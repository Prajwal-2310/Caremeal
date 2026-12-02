import { sqlConnectionPool } from "../config/DBConfig.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export async function registerUser(request, response) {

    try {
        const { name, email, phone, password, role } = request.body;

        const checkQuery = `
            SELECT email, phone
            FROM users
            WHERE email = ? OR (phone = ? AND phone IS NOT NULL)
        `;

        const [existingUsers] = await sqlConnectionPool.query(
            checkQuery,
            [email, phone || null]
        );

        if (existingUsers.some(user => user.email === email)) {
            return response.status(409).send({
                message: "Email already registered"
            });
        }

        if (phone && existingUsers.some(user => user.phone === phone)) {
            return response.status(409).send({
                message: "Phone number already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const insertQuery = `
            INSERT INTO users (name, email, phone, password, role)
            VALUES (?, ?, ?, ?, ?)
        `;

        const [result] = await sqlConnectionPool.query(
            insertQuery,
            [name, email, phone || null, hashedPassword, role]
        );

        return response.status(201).send({
            message: "User Registered Successfully",
            userId: result.insertId
        });

    } catch (error) {

        console.log("Registration Error:", error);

        if (error.code === "ER_DUP_ENTRY") {
            return response.status(409).send({
                message: "Email or phone number already registered"
            });
        }

        return response.status(500).send({
            message: "Something Went Wrong"
        });
    }
}

export async function loginUser(request, response) {
    try {

        const { email, password } = request.body;

        const loginQuery = `select * from users where email = ?`;

        const [result] = await sqlConnectionPool.query(loginQuery, [email]);

        console.log(result);


        if (result.length === 0) {
            response.send({ message: "Email is not valid" });
        } else {
            const data = result[0];
            const isValid = await bcrypt.compare(password, data.password);

            if (isValid) {
                if (data.status !== "active") {
                    return response.status(403).send({ message: "Account is inactive" });
                }

                const token = jwt.sign({ userId: data.user_id, role: data.role },
                    process.env.JWT_SECRET,
                    { expiresIn: process.env.JWT_EXPIRES_IN })

                response.send({
                    message: "Login Successful",
                    token,
                    user: {
                        userId: data.user_id,
                        name: data.name,
                        email: data.email,
                        role: data.role
                    }
                });
            } else {
                response.status(401).send({ message: "Password is not valid" });
            }
        }

    } catch (error) {
        console.log(error);
        response.status(500).send({ message: "Something went wrong" });
    }
}

export async function getDeliveryPersonnel(request, response) {
    try {
        const query = `SELECT user_id, name, email, phone, status FROM users WHERE role = 'delivery' AND status = 'active'`;
        const [results] = await sqlConnectionPool.query(query);
        return response.status(200).send({
            message: "Delivery personnel fetched successfully",
            deliveryUsers: results
        });
    } catch (error) {
        console.log(error);
        return response.status(500).send({ message: "Something went wrong" });
    }
}

export async function getAllUsers(request, response) {
    try {
        const query = `SELECT user_id, name, email, phone, role, status FROM users ORDER BY user_id DESC`;
        const [results] = await sqlConnectionPool.query(query);
        return response.status(200).send({
            message: "Users fetched successfully",
            users: results
        });
    } catch (error) {
        console.log(error);
        return response.status(500).send({ message: "Something went wrong" });
    }
}

export async function updateUserStatus(request, response) {
    try {
        const { id } = request.params;
        const { status } = request.body;
        if (!['active', 'inactive'].includes(status)) {
            return response.status(400).send({ message: "Invalid status value" });
        }
        await sqlConnectionPool.query(`UPDATE users SET status = ? WHERE user_id = ?`, [status, id]);
        return response.status(200).send({ message: "User status updated successfully", userId: id, status });
    } catch (error) {
        console.log(error);
        return response.status(500).send({ message: "Something went wrong" });
    }
}


