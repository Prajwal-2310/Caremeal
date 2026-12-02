import { sqlConnectionPool } from "../config/DBConfig.js";

export async function addKitchen(request, response) {
    try {
        const { kitchen_name, contact_number, address } = request.body;

        if (!kitchen_name || !address) {
            return response.status(400).send({ message: "Kitchen_Name and Address is Required" })
        };

        const insertQry = `insert into kitchens (kitchen_name, contact_number, address) 
                       values(?,?,?)`;

        const [result] = await sqlConnectionPool.query(insertQry, [kitchen_name, contact_number || null, address]);

        response.status(201).send({ message: "Kitchen Added Successful", KitchenId: result.insertId, Status: "Pending" });

    } catch (error) {
        console.log(error);
        response.status(500).send({message: "Something Went Wrong"});
    };
};


export async function getAllKitchens(request, response) {
    try {
        const role = request.user.role;

        let showData;

        if (role === "admin") {
            showData = `SELECT * FROM kitchens`;
        } else {
            showData = `SELECT * FROM kitchens WHERE status = 'approved'`;
        }

        const [result] = await sqlConnectionPool.query(showData);

        return response.status(200).send({
            message: "Kitchens Fetched Successfully",
            kitchens: result
        });

    } catch (error) {
        console.log(error);

        return response.status(500).send({
            message: "Something Went Wrong"
        });
    }
};



export async function getKitchenById(request, response) {
    try {
        const { id } = request.params;
        const role = request.user.role;

        let fetchQuery;

        if (role === "admin") {
            fetchQuery = `SELECT * FROM kitchens WHERE kitchen_id = ?`;
        } else {
            fetchQuery = `SELECT * FROM kitchens WHERE kitchen_id = ? AND status = 'approved'`;
        }

        const [result] = await sqlConnectionPool.query( fetchQuery, [id]);

        if (result.length === 0) {
            return response.status(404).send({
                message: `Kitchen with ID ${id} not found`
            });
        }

        return response.status(200).send({
            message: "Kitchen Fetched Successfully",
            kitchen: result[0]
        });

    } catch (error) {
        console.log(error);

        return response.status(500).send({
            message: "Something Went Wrong"
        });
    }
};



export async function updateKitchen(request, response) {
    try {
        const { id } = request.params;

        const {kitchen_name, contact_number, address, status} = request.body;

        if (!kitchen_name || !address) {
            return response.status(400).send({
                message: "Kitchen Name and Address are required"
            });
        }

        const allowedStatus = ["pending", "approved", "rejected"];

        if (status && !allowedStatus.includes(status)) {
            return response.status(400).send({
                message: "Invalid kitchen status"
            });
        }

        const checkQuery = `SELECT kitchen_id FROM kitchens WHERE kitchen_id = ?`;

        const [kitchen] = await sqlConnectionPool.query(checkQuery,[id]);

        if (kitchen.length === 0) {
            return response.status(404).send({
                message: "Kitchen not found"
            });
        }

        // Update kitchen
        const updateQuery = `UPDATE kitchens SET kitchen_name = ?, contact_number = ?,
            address = ?, status = ?
            WHERE kitchen_id = ?`;

        await sqlConnectionPool.query(updateQuery, [
            kitchen_name, contact_number || null, address, status || "pending", id]);

        return response.status(200).send({
            message: "Kitchen Updated Successfully",
            kitchenId: id
        });

    } catch (error) {
        console.log(error);

        return response.status(500).send({
            message: "Something Went Wrong"
        });
    }
};


export async function deleteKitchen(request, response) {
    try {
        const { id } = request.params;

        const checkQuery = `SELECT kitchen_id FROM kitchens WHERE kitchen_id = ?`;

        const [kitchen] = await sqlConnectionPool.query(checkQuery, [id]);

        if (kitchen.length === 0) {
            return response.status(404).send({
                message: "Kitchen not found"
            });
        }

        const deleteQuery = `DELETE FROM kitchens WHERE kitchen_id = ?`;

        await sqlConnectionPool.query(deleteQuery, [id]);

        return response.status(200).send({
            message: "Kitchen Deleted Successfully",
            kitchenId: id
        });

    } catch (error) {
        console.log(error);

        if (error.code === "ER_ROW_IS_REFERENCED_2") {
            return response.status(409).send({
                message: "Kitchen cannot be deleted because it is being used elsewhere"
            });
        }

        return response.status(500).send({
            message: "Something Went Wrong"
        });
    }
}


