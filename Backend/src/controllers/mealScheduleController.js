import { sqlConnectionPool } from "../config/DBConfig.js";


export async function addMealSchedule(request, response) {
    try {
        const { patient_id, diet_id, meal_type, scheduled_date, scheduled_time } = request.body;

        if (!patient_id || !diet_id || !meal_type || !scheduled_date || !scheduled_time) {
            return response.status(400).send({ message: "All fields are required" });
        }

        if (!Number.isInteger(Number(patient_id)) || Number(patient_id) <= 0 || !Number.isInteger(Number(diet_id)) || Number(diet_id) <= 0) {
            return response.status(400).send({ message: "Invalid patient ID or diet ID" });
        }

        const allowedTypes = ["breakfast", "lunch", "dinner", "other"];

        if (!allowedTypes.includes(meal_type)) {
            return response.status(400).send({ message: "Invalid meal type" });
        }

        const checkPatientQuery = `SELECT patient_id FROM patients WHERE patient_id = ?`;

        const [patient] = await sqlConnectionPool.query(checkPatientQuery, [patient_id]);

        if (patient.length === 0) {
            return response.status(404).send({ message: "Patient not found" });
        }

        const checkDietQuery = `SELECT diet_id FROM diet_plans WHERE diet_id = ? AND patient_id = ?`;
        const [diet] = await sqlConnectionPool.query(checkDietQuery, [diet_id, patient_id]);

        if (diet.length === 0) {
            return response.status(404).send({ message: "Diet plan not found for this patient" });
        }

        const duplicateQuery = `SELECT schedule_id FROM meal_schedules WHERE patient_id = ? AND meal_type = ? AND scheduled_date = ?`;
        
        const [existingSchedule] = await sqlConnectionPool.query(duplicateQuery, [patient_id, meal_type, scheduled_date]);

        if (existingSchedule.length > 0) {
            return response.status(409).send({ message: "A meal schedule already exists for this patient, meal type and date" });
        }

        const insertQuery = `INSERT INTO meal_schedules (patient_id, diet_id, meal_type, scheduled_date, scheduled_time) VALUES (?, ?, ?, ?, ?)`;

        const [result] = await sqlConnectionPool.query(insertQuery, [patient_id, diet_id, meal_type, scheduled_date, scheduled_time]);

        return response.status(201).send({ message: "Meal Schedule Added Successfully", scheduleId: result.insertId });

    } catch (error) {
        console.log(error);

        if (error.code === "ER_DUP_ENTRY") {
            return response.status(409).send({ message: "A meal schedule already exists for this patient, meal type and date" });
        }

        return response.status(500).send({ message: "Something Went Wrong" });
    }
}



export async function getAllMealSchedules(request, response) {
    try {
        const user_id = request.user.userId;
        const role = request.user.role;

        let fetchQuery;

        if (role === "admin") {
            fetchQuery = `SELECT * FROM meal_schedules ORDER BY scheduled_date, scheduled_time`;
        } else if (role === "user") {
            fetchQuery = `SELECT ms.* FROM meal_schedules ms INNER JOIN patients p ON ms.patient_id = p.patient_id WHERE p.user_id = ? ORDER BY ms.scheduled_date, ms.scheduled_time`;
        } else {
            fetchQuery = `SELECT ms.* FROM meal_schedules ms INNER JOIN orders o ON ms.order_id = o.order_id WHERE o.delivery_user_id = ? ORDER BY ms.scheduled_date, ms.scheduled_time`;
        }

        let queryParams = role === "admin" ? [] : [user_id];

        const [result] = await sqlConnectionPool.query(fetchQuery, queryParams);

        return response.status(200).send({ message: "Meal Schedules Fetched Successfully", schedules: result });

    } catch (error) {
        console.log(error);
        return response.status(500).send({ message: "Something Went Wrong" });
    }
};


export async function getMealScheduleById(request, response) {
    try {
        const { id } = request.params;
        const user_id = request.user.userId;
        const role = request.user.role;

        let fetchQuery;
        let queryParams;

        if (role === "admin") {
            fetchQuery = `SELECT * FROM meal_schedules WHERE schedule_id = ?`;
            queryParams = [id];
        } else if (role === "user") {
            fetchQuery = `SELECT ms.* FROM meal_schedules ms INNER JOIN patients p ON ms.patient_id = p.patient_id WHERE ms.schedule_id = ? AND p.user_id = ?`;
            queryParams = [id, user_id];
        } else {
            fetchQuery = `SELECT ms.* FROM meal_schedules ms INNER JOIN orders o ON ms.order_id = o.order_id WHERE ms.schedule_id = ? AND o.delivery_user_id = ?`;
            queryParams = [id, user_id];
        }

        const [result] = await sqlConnectionPool.query(fetchQuery, queryParams);

        if (result.length === 0) {
            return response.status(404).send({ message: "Meal Schedule not found" });
        }

        return response.status(200).send({ message: "Meal Schedule Fetched Successfully", schedule: result[0] });

    } catch (error) {
        console.log(error);
        return response.status(500).send({ message: "Something Went Wrong" });
    }
}




export async function updateMealSchedule(request, response) {
    try {
        const { id } = request.params;
        const { meal_type, scheduled_date, scheduled_time } = request.body;

        if (!meal_type || !scheduled_date || !scheduled_time) {
            return response.status(400).send({ message: "Meal Type, Scheduled Date and Scheduled Time are required" });
        }

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return response.status(400).send({ message: "Invalid Schedule ID" });
        }

        const allowedTypes = ["breakfast", "lunch", "dinner", "other"];

        if (!allowedTypes.includes(meal_type)) {
            return response.status(400).send({ message: "Invalid meal type" });
        }

        const [schedule] = await sqlConnectionPool.query(
            `SELECT schedule_id, patient_id, schedule_status FROM meal_schedules WHERE schedule_id = ?`,
            [id]
        );

        if (schedule.length === 0) {
            return response.status(404).send({ message: "Meal Schedule not found" });
        }

        if (schedule[0].schedule_status !== "scheduled") {
            return response.status(400).send({ message: "Only scheduled meals can be updated" });
        }

        const duplicateQuery = `SELECT schedule_id FROM meal_schedules WHERE patient_id = ? AND meal_type = ? AND scheduled_date = ? AND schedule_id != ?`;

        const [existingSchedule] = await sqlConnectionPool.query(
            duplicateQuery,
            [schedule[0].patient_id, meal_type, scheduled_date, id]
        );

        if (existingSchedule.length > 0) {
            return response.status(409).send({ message: "A meal schedule already exists for this patient, meal type and date" });
        }

        await sqlConnectionPool.query(
            `UPDATE meal_schedules SET meal_type = ?, scheduled_date = ?, scheduled_time = ? WHERE schedule_id = ?`,
            [meal_type, scheduled_date, scheduled_time, id]
        );

        return response.status(200).send({ message: "Meal Schedule Updated Successfully", scheduleId: id });

    } catch (error) {
        console.log(error);

        if (error.code === "ER_DUP_ENTRY") {
            return response.status(409).send({ message: "Duplicate meal schedule not allowed" });
        }

        return response.status(500).send({ message: "Something Went Wrong" });
    }
}




export async function deleteMealSchedule(request, response) {
    try {
        const { id } = request.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return response.status(400).send({ message: "Invalid Schedule ID" });
        }

        const [schedule] = await sqlConnectionPool.query(
            `SELECT schedule_id, schedule_status FROM meal_schedules WHERE schedule_id = ?`,
            [id]
        );

        if (schedule.length === 0) {
            return response.status(404).send({ message: "Meal Schedule not found" });
        }

        if (schedule[0].schedule_status !== "scheduled") {
            return response.status(400).send({ message: "Only scheduled meals can be deleted" });
        }

        await sqlConnectionPool.query(
            `DELETE FROM meal_schedules WHERE schedule_id = ?`,
            [id]
        );

        return response.status(200).send({ message: "Meal Schedule Deleted Successfully", scheduleId: id });

    } catch (error) {
        console.log(error);

        if (error.code === "ER_ROW_IS_REFERENCED_2") {
            return response.status(409).send({ message: "Meal Schedule cannot be deleted because it is being used elsewhere" });
        }

        return response.status(500).send({ message: "Something Went Wrong" });
    }
}
