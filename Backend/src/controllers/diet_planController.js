import { sqlConnectionPool } from "../config/DBConfig.js";


export async function addDietPlan(request, response) {
    try {

        const admin_id = request.user.userId;


        const { patient_id, diet_type, food_restrictions, instructions, start_date, end_date } = request.body;


        if (!patient_id || !diet_type || !start_date) {
            return response.status(400).send({
                message: "Patient ID, Diet Type and Start Date are required"
            });
        }

        const checkPatient = `
            SELECT patient_id FROM patients
            WHERE patient_id = ?
        `;

        const [patient] = await sqlConnectionPool.query(checkPatient, [patient_id]);

        if (patient.length === 0) {
            return response.status(404).send({
                message: "Patient not found"
            });
        }

        const getAdmin = `SELECT name FROM users WHERE user_id = ?`;

        const [admin] = await sqlConnectionPool.query(getAdmin, [admin_id]);

        if (admin.length === 0) {
            return response.status(404).send({
                message: "Admin not found"
            });
        }

        // Insert diet plan
        const insertQry = `
            INSERT INTO diet_plans
            (
                patient_id,
                prescribed_by,
                diet_type,
                food_restrictions,
                instructions,
                start_date,
                end_date
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `;

        const [result] = await sqlConnectionPool.query(
            insertQry,
            [
                patient_id,
                admin[0].name,
                diet_type,
                food_restrictions || null,
                instructions || null,
                start_date,
                end_date || null
            ]
        );

        return response.status(201).send({
            message: "Diet Plan Added Successfully",
            dietId: result.insertId
        });

    } catch (error) {
        console.log(error);

        if (error.code === "ER_NO_REFERENCED_ROW_2") {
            return response.status(400).send({
                message: "Invalid patient reference"
            });
        }

        return response.status(500).send({
            message: "Something Went Wrong"
        });
    }
};


export async function getAllDietPlans(request, response) {
    try {
        // Fetch all diet plans
        const showData = `SELECT * FROM diet_plans`;

        const [result] = await sqlConnectionPool.query(showData);

        return response.status(200).send({
            message: "Diet Plans Fetched Successfully",
            dietPlans: result
        });

    } catch (error) {
        console.log(error);

        return response.status(500).send({
            message: "Something Went Wrong"
        });
    }
};

export async function getMyDietPlans(request, response) {
    try {
        const user_id = request.user.userId;

        const fetchQuery = `
            SELECT dp.*
            FROM diet_plans dp
            INNER JOIN patients p
            ON dp.patient_id = p.patient_id
            WHERE p.user_id = ?
        `;

        const [result] = await sqlConnectionPool.query(
            fetchQuery,
            [user_id]
        );

        return response.status(200).send({
            message: "Your Diet Plans Fetched Successfully",
            dietPlans: result
        });

    } catch (error) {
        console.log(error);

        return response.status(500).send({
            message: "Something Went Wrong"
        });
    }
}



export async function updateDietPlan(request, response) {
    try {
        const { id } = request.params;

        const {
            patient_id,
            diet_type,
            food_restrictions,
            instructions,
            start_date,
            end_date
        } = request.body;

        // Validate required fields
        if (!patient_id || !diet_type || !start_date) {
            return response.status(400).send({
                message: "Patient ID, Diet Type and Start Date are required"
            });
        }

        // Check whether patient exists
        const checkPatient = `
            SELECT patient_id FROM patients
            WHERE patient_id = ?
        `;

        const [patient] = await sqlConnectionPool.query(
            checkPatient, [patient_id] );

        if (patient.length === 0) {
            return response.status(404).send({
                message: "Patient not found"
            });
        }

        // Check whether diet plan exists
        const checkDietPlan = `
            SELECT diet_id FROM diet_plans
            WHERE diet_id = ?
        `;

        const [dietPlan] = await sqlConnectionPool.query(
            checkDietPlan, [id] );

        if (dietPlan.length === 0) {
            return response.status(404).send({
                message: "Diet Plan not found"
            });
        }

        // Update diet plan
        const updateQuery = `
            UPDATE diet_plans
            SET patient_id = ?, diet_type = ?, food_restrictions = ?,
                instructions = ?, start_date = ?, end_date = ?
            WHERE diet_id = ? `;

        await sqlConnectionPool.query(updateQuery, [
            patient_id,
            diet_type,
            food_restrictions || null,
            instructions || null,
            start_date,
            end_date || null,
            id
        ]);

        return response.status(200).send({
            message: "Diet Plan Updated Successfully",
            dietId: id
        });

    } catch (error) {
        console.log(error);

        if (error.code === "ER_NO_REFERENCED_ROW_2") {
            return response.status(400).send({
                message: "Invalid patient reference"
            });
        }

        return response.status(500).send({
            message: "Something Went Wrong"
        });
    }
}



export async function deleteDietPlan(request, response) {
    try {
        const { id } = request.params;

        // Check whether diet plan exists
        const checkQuery = `
            SELECT diet_id FROM diet_plans
            WHERE diet_id = ?
        `;

        const [dietPlan] = await sqlConnectionPool.query(
            checkQuery, [id]
        );

        if (dietPlan.length === 0) {
            return response.status(404).send({
                message: `Diet Plan with ID ${id} not found`
            });
        }

        // Delete diet plan
        const deleteQuery = `
            DELETE FROM diet_plans
            WHERE diet_id = ?
        `;

        await sqlConnectionPool.query(deleteQuery, [id]);

        return response.status(200).send({
            message: "Diet Plan Deleted Successfully",
            dietId: id
        });

    } catch (error) {
        console.log(error);

        if (error.code === "ER_ROW_IS_REFERENCED_2") {
            return response.status(409).send({
                message: "Cannot delete this diet plan because it is associated with other records"
            });
        }

        return response.status(500).send({
            message: "Something Went Wrong"
        });
    }
}



