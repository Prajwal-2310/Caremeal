import { sqlConnectionPool } from "../config/DBConfig.js";


export async function addOrder(request, response) {
    let connection;

    try {
        const user_id = request.user.userId;
        const { patient_id, schedule_id, items } = request.body;

        if (!patient_id || !schedule_id || !Array.isArray(items) || items.length === 0) {
            return response.status(400).send({ message: "Patient ID, Schedule ID and at least one meal item are required" });
        }

        if (!Number.isInteger(Number(patient_id)) || Number(patient_id) <= 0 || !Number.isInteger(Number(schedule_id)) || Number(schedule_id) <= 0) {
            return response.status(400).send({ message: "Invalid patient ID or schedule ID" });
        }

        for (const item of items) {
            if (!Number.isInteger(Number(item.meal_id)) || Number(item.meal_id) <= 0 || !Number.isInteger(Number(item.quantity)) || Number(item.quantity) <= 0) {
                return response.status(400).send({ message: "Invalid meal ID or quantity" });
            }
        }

        const patientQuery = `SELECT patient_id, hospital_id FROM patients WHERE patient_id = ? AND user_id = ?`;
        const [patient] = await sqlConnectionPool.query(patientQuery, [patient_id, user_id]);

        if (patient.length === 0) {
            return response.status(404).send({ message: "Patient not found" });
        }

        const hospital_id = patient[0].hospital_id;

        connection = await sqlConnectionPool.getConnection();
        await connection.beginTransaction();

        // Check whether the schedule belongs to this patient
        const scheduleQuery = `SELECT * FROM meal_schedules WHERE schedule_id = ? AND patient_id = ? FOR UPDATE`;
        const [schedule] = await connection.query(scheduleQuery, [schedule_id, patient_id]);

        if (schedule.length === 0) {
            throw new Error("Schedule not found");
        }

        if (schedule[0].schedule_status !== "scheduled" || schedule[0].order_id !== null) {
            throw new Error("This meal schedule is not available for ordering");
        }

        let total_amount = 0;
        let selectedKitchenId = null;
        const orderItems = [];

        for (const item of items) {
            const mealQuery = `SELECT m.meal_id, m.kitchen_id, m.price FROM meals m INNER JOIN kitchens k ON m.kitchen_id = k.kitchen_id WHERE m.meal_id = ? AND m.availability = 1 AND k.status = 'approved' FOR UPDATE`;

            const [meal] = await connection.query(mealQuery, [item.meal_id]);

            if (meal.length === 0) {
                throw new Error(`Meal with ID ${item.meal_id} is not available`);
            }

            if (selectedKitchenId === null) {
                selectedKitchenId = meal[0].kitchen_id;
            } else if (selectedKitchenId !== meal[0].kitchen_id) {
                throw new Error("One order can contain meals from only one kitchen");
            }

            const price = Number(meal[0].price);
            const subtotal = price * Number(item.quantity);

            total_amount += subtotal;

            orderItems.push({
                meal_id: meal[0].meal_id,
                quantity: Number(item.quantity),
                price: price
            });
        }

        const insertOrderQuery = `INSERT INTO orders (patient_id, user_id, hospital_id, total_amount) VALUES (?, ?, ?, ?)`;

        const [orderResult] = await connection.query(insertOrderQuery, [patient_id, user_id, hospital_id, total_amount]);

        const order_id = orderResult.insertId;

        const insertItemQuery = `INSERT INTO order_items (order_id, meal_id, quantity, price) VALUES (?, ?, ?, ?)`;

        for (const item of orderItems) {
            await connection.query(insertItemQuery, [order_id, item.meal_id, item.quantity, item.price]);
        }

        // Link the order with the meal schedule
        await connection.query(
            `UPDATE meal_schedules SET order_id = ?, schedule_status = 'ordered' WHERE schedule_id = ?`,
            [order_id, schedule_id]
        );

        await connection.commit();

        return response.status(201).send({
            message: "Order Placed Successfully",
            orderId: order_id,
            scheduleId: schedule_id,
            totalAmount: total_amount
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        console.log(error);

        if (error.message.startsWith("Meal with ID") || error.message === "One order can contain meals from only one kitchen" || error.message === "Schedule not found" || error.message === "This meal schedule is not available for ordering") {
            return response.status(400).send({ message: error.message });
        }

        return response.status(500).send({ message: "Something Went Wrong" });

    } finally {
        if (connection) {
            connection.release();
        }
    }
}


export async function getAllOrders(request, response) {
    try {
        const user_id = request.user.userId;
        const role = request.user.role;

        let fetchQuery;
        let queryParams = [];

        if (role === "admin") {

            fetchQuery = `SELECT * FROM orders ORDER BY order_date DESC`;

        } else if (role === "user") {

            fetchQuery = `SELECT * FROM orders WHERE user_id = ? ORDER BY order_date DESC `;

            queryParams = [user_id];

        } else if (role === "delivery") {

            fetchQuery = `SELECT * FROM orders WHERE delivery_user_id = ? ORDER BY order_date DESC`;

            queryParams = [user_id];

        }

        const [result] = await sqlConnectionPool.query( fetchQuery,queryParams);

        return response.status(200).send({
            message: "Orders Fetched Successfully",
            orders: result
        });

    } catch (error) {
        console.log(error);

        return response.status(500).send({
            message: "Something Went Wrong"
        });
    }
};


export async function getOrderById(request, response) {
    try {
        const { id } = request.params;

        const user_id = request.user.userId;
        const role = request.user.role;

        let fetchQuery;
        let queryParams = [];

        if (role === "admin") {

            fetchQuery = `SELECT * FROM orders WHERE order_id = ?`;

            queryParams = [id];

        } else if (role === "user") {

            fetchQuery = `SELECT * FROM orders WHERE order_id = ? AND user_id = ?`;

            queryParams = [id, user_id];

        } else if (role === "delivery") {

            fetchQuery = `SELECT * FROM orders WHERE order_id = ? AND delivery_user_id = ?`;

            queryParams = [id, user_id];

        }

        const [result] = await sqlConnectionPool.query(fetchQuery, queryParams);

        if (result.length === 0) {
            return response.status(404).send({
                message: "Order not found"
            });
        }

        return response.status(200).send({
            message: "Order Fetched Successfully",
            order: result[0]
        });

    } catch (error) {
        console.log(error);

        return response.status(500).send({
            message: "Something Went Wrong"
        });
    }
};



export async function updateOrderStatus(request, response) {
    let connection;

    try {
        const { id } = request.params;
        const { order_status } = request.body;
        const user_id = request.user.userId;
        const role = request.user.role;

        const allowedStatuses = ["pending", "confirmed", "preparing", "out_for_delivery", "delivered", "cancelled"];

        if (!order_status || !allowedStatuses.includes(order_status)) {
            return response.status(400).send({ message: "Invalid order status" });
        }

        connection = await sqlConnectionPool.getConnection();
        await connection.beginTransaction();

        const [order] = await connection.query(
            `SELECT * FROM orders WHERE order_id = ? FOR UPDATE`,
            [id]
        );

        if (order.length === 0) {
            await connection.rollback();
            return response.status(404).send({ message: "Order not found" });
        }

        const currentStatus = order[0].order_status;

        if (role === "delivery") {
            if (order[0].delivery_user_id !== user_id) {
                await connection.rollback();
                return response.status(403).send({ message: "This order is not assigned to you" });
            }

            if (!["out_for_delivery", "delivered"].includes(order_status)) {
                await connection.rollback();
                return response.status(403).send({ message: "You cannot set this order status" });
            }
        }

        const transitions = {
            pending: ["confirmed", "cancelled"],
            confirmed: ["preparing", "cancelled"],
            preparing: ["out_for_delivery", "cancelled"],
            out_for_delivery: ["delivered"],
            delivered: [],
            cancelled: []
        };

        if (!transitions[currentStatus]?.includes(order_status)) {
            await connection.rollback();
            return response.status(400).send({ message: "Invalid order status transition" });
        }

        await connection.query(
            `UPDATE orders SET order_status = ? WHERE order_id = ?`,
            [order_status, id]
        );

        // Automatically update the linked meal schedule
        if (order_status === "delivered") {
            await connection.query(
                `UPDATE meal_schedules SET schedule_status = 'delivered' WHERE order_id = ? AND schedule_status = 'ordered'`,
                [id]
            );
        }

        await connection.commit();

        return response.status(200).send({
            message: "Order Status Updated Successfully",
            orderId: id,
            orderStatus: order_status
        });

    } catch (error) {
        if (connection) await connection.rollback();

        console.log(error);
        return response.status(500).send({ message: "Something Went Wrong" });

    } finally {
        if (connection) connection.release();
    }
}


export async function assignDeliveryPerson(request, response) {
    try {
        const { id } = request.params;
        const { delivery_user_id } = request.body;

        if (!delivery_user_id) {
            return response.status(400).send({ message: "Delivery User ID is required" });
        }

        const checkOrderQuery = `SELECT order_id FROM orders WHERE order_id = ?`;
        const [order] = await sqlConnectionPool.query(checkOrderQuery, [id]);

        if (order.length === 0) {
            return response.status(404).send({ message: "Order not found" });
        }

        const checkUserQuery = `SELECT user_id FROM users WHERE user_id = ? AND role = 'delivery' AND status = 'active'`;
        const [deliveryUser] = await sqlConnectionPool.query(checkUserQuery, [delivery_user_id]);

        if (deliveryUser.length === 0) {
            return response.status(404).send({ message: "Active delivery person not found" });
        }

        const updateQuery = `UPDATE orders SET delivery_user_id = ? WHERE order_id = ?`;
        await sqlConnectionPool.query(updateQuery, [delivery_user_id, id]);

        return response.status(200).send({ message: "Delivery Person Assigned Successfully", orderId: id, deliveryUserId: delivery_user_id });

    } catch (error) {
        console.log(error);
        return response.status(500).send({ message: "Something Went Wrong" });
    }
};


export async function getOrderItems(request, response) {
    try {
        const { id } = request.params;
        const user_id = request.user.userId;
        const role = request.user.role;

        let checkQuery;
        let queryParams;

        if (role === "admin") {
            checkQuery = `SELECT order_id FROM orders WHERE order_id = ?`;
            queryParams = [id];
        } else if (role === "user") {
            checkQuery = `SELECT order_id FROM orders WHERE order_id = ? AND user_id = ?`;
            queryParams = [id, user_id];
        } else {
            checkQuery = `SELECT order_id FROM orders WHERE order_id = ? AND delivery_user_id = ?`;
            queryParams = [id, user_id];
        }

        const [order] = await sqlConnectionPool.query(checkQuery, queryParams);

        if (order.length === 0) {
            return response.status(404).send({ message: "Order not found" });
        }

        const fetchQuery = `SELECT oi.order_item_id, oi.order_id, oi.meal_id, m.meal_name, oi.quantity, oi.price FROM order_items oi INNER JOIN meals m ON oi.meal_id = m.meal_id WHERE oi.order_id = ?`;

        const [result] = await sqlConnectionPool.query(fetchQuery, [id]);

        return response.status(200).send({ message: "Order Items Fetched Successfully", orderItems: result });

    } catch (error) {
        console.log(error);
        return response.status(500).send({ message: "Something Went Wrong" });
    }
};



export async function cancelOrder(request, response) {
    let connection;

    try {
        const { id } = request.params;
        const user_id = request.user.userId;
        const role = request.user.role;

        connection = await sqlConnectionPool.getConnection();
        await connection.beginTransaction();

        let checkQuery;
        let queryParams;

        if (role === "admin") {
            checkQuery = `SELECT order_id, order_status FROM orders WHERE order_id = ? FOR UPDATE`;
            queryParams = [id];
        } else {
            checkQuery = `SELECT order_id, order_status FROM orders WHERE order_id = ? AND user_id = ? FOR UPDATE`;
            queryParams = [id, user_id];
        }

        const [order] = await connection.query(checkQuery, queryParams);

        if (order.length === 0) {
            await connection.rollback();
            return response.status(404).send({ message: "Order not found" });
        }

        if (["out_for_delivery", "delivered", "cancelled"].includes(order[0].order_status)) {
            await connection.rollback();
            return response.status(400).send({ message: "This order cannot be cancelled" });
        }

        // Cancel the order
        await connection.query(
            `UPDATE orders SET order_status = 'cancelled' WHERE order_id = ?`,
            [id]
        );

        // Cancel its linked meal schedule
        await connection.query(
            `UPDATE meal_schedules SET schedule_status = 'cancelled' WHERE order_id = ? AND schedule_status = 'ordered'`,
            [id]
        );

        await connection.commit();

        return response.status(200).send({
            message: "Order and Meal Schedule Cancelled Successfully",
            orderId: id
        });

    } catch (error) {
        if (connection) await connection.rollback();

        console.log(error);
        return response.status(500).send({ message: "Something Went Wrong" });

    } finally {
        if (connection) connection.release();
    }
}


export async function getAssignedDeliveries(request, response) {
    try {
        const user_id = request.user.userId;

        const fetchQuery = `SELECT o.*, p.patient_name, p.room_number, h.hospital_name, h.address FROM orders o INNER JOIN patients p ON o.patient_id = p.patient_id INNER JOIN hospitals h ON o.hospital_id = h.hospital_id WHERE o.delivery_user_id = ? ORDER BY o.order_date DESC`;

        const [result] = await sqlConnectionPool.query(fetchQuery, [user_id]);

        return response.status(200).send({ message: "Assigned Deliveries Fetched Successfully", deliveries: result });

    } catch (error) {
        console.log(error);
        return response.status(500).send({ message: "Something Went Wrong" });
    }
}



export async function getDeliveryDetails(request, response) {
  try {
    const order_id = request.params.id;
    const user_id = request.user.userId;

    const fetchQuery = `SELECT o.order_id, o.order_status, o.order_date, o.total_amount, p.patient_name, p.room_number, h.hospital_name, h.address, h.contact_number FROM orders o INNER JOIN patients p ON o.patient_id = p.patient_id INNER JOIN hospitals h ON o.hospital_id = h.hospital_id WHERE o.order_id = ? AND o.delivery_user_id = ?`;

    const [order] = await sqlConnectionPool.query(fetchQuery, [order_id, user_id]);

    if (order.length === 0) return response.status(404).send({ message: "Assigned order not found" });

    const itemsQuery = `SELECT oi.meal_id, m.meal_name, oi.quantity, oi.price FROM order_items oi INNER JOIN meals m ON oi.meal_id = m.meal_id WHERE oi.order_id = ?`;

    const [items] = await sqlConnectionPool.query(itemsQuery, [order_id]);

    return response.status(200).send({ message: "Delivery Details Fetched Successfully", order: order[0], items });
  } catch (error) {
    console.log(error);
    return response.status(500).send({ message: "Something Went Wrong" });
  }
}
