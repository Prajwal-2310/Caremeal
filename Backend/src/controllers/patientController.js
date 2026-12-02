import { sqlConnectionPool } from "../config/DBConfig.js";

export async function addPatient(request, response) {
    try {
        const user_id = request.user.userId;
        const { hospital_id, patient_name, room_number, admission_date, discharge_date } = request.body

        if (!patient_name || !admission_date || !hospital_id) {
            return response.status(400).send({
                message: "Patient Name , Admission Date and Hospital_id are required"
            });
        };

        const checkHospital = `
            SELECT hospital_id FROM hospitals
            WHERE hospital_id = ?
        `;

        const [hospital] = await sqlConnectionPool.query(
            checkHospital,
            [hospital_id]
        );

        if (hospital.length === 0) {
            return response.status(404).send({
                message: "Hospital not found"
            });
        }

        const insertQry = `Insert into patients(user_id, hospital_id, patient_name, room_number, admission_date, discharge_date) values(?,?,?,?,?,?)`;

        const [result] = await sqlConnectionPool.query(insertQry, [user_id, hospital_id, patient_name, room_number || null, admission_date, discharge_date || null]);
        console.log(result.insertId);

        response.status(201).send({ message: "Patient Added Successful", PatientId: result.insertId });
    } catch (error) {
        console.log(error);
        return response.status(500).send({ message: "Something Went Wrong" });

        if (error.code === "ER_NO_REFERENCED_ROW_2") {
            return response.status(400).send({
                message: "Invalid user or hospital reference"
            });
        }

        return response.status(500).send({
            message: "Something Went Wrong"
        });
    }

};

export async function getAllPatients(request, response) {
    try {
        const user_id = request.user.userId;
        const role = request.user.role;

        let showData;
        let queryParams = [];

        if (role === "admin") {
            showData = `
                SELECT p.*, h.hospital_name, h.city
                FROM patients p
                LEFT JOIN hospitals h ON p.hospital_id = h.hospital_id
                ORDER BY p.patient_id DESC
            `;
        } else {
            showData = `
                SELECT p.*, h.hospital_name, h.city
                FROM patients p
                LEFT JOIN hospitals h ON p.hospital_id = h.hospital_id
                WHERE p.user_id = ?
                ORDER BY p.patient_id DESC
            `;
            queryParams = [user_id];
        }

        const [result] = await sqlConnectionPool.query(showData, queryParams);
        return response.status(200).send({
            message: "Patients Fetched Successfully",
            patients: result
        });
    } catch (error) {
        console.log(error);
        return response.status(500).send({ message: "Something Went Wrong" });
    }
};

export async function getPatientById(request, response) {
    try {
        const { id } = request.params;

        const user_id = request.user.userId;
        const role = request.user.role;

        let fetchDataFromId;
        let queryParams;

        if (role === "admin") {
            fetchDataFromId = `
                SELECT p.*, h.hospital_name, h.city
                FROM patients p
                LEFT JOIN hospitals h ON p.hospital_id = h.hospital_id
                WHERE p.patient_id = ?
            `;

            queryParams = [id];

        } else if (role === "user") {
            fetchDataFromId = `
                SELECT p.*, h.hospital_name, h.city
                FROM patients p
                LEFT JOIN hospitals h ON p.hospital_id = h.hospital_id
                WHERE p.patient_id = ? AND p.user_id = ?
            `;

            queryParams = [id, user_id];
        }

        const [result] = await sqlConnectionPool.query(
            fetchDataFromId,
            queryParams
        );

        if (result.length > 0) {
            return response.status(200).send({
                message: "Patient Fetched Successfully",
                patient: result[0]
            });
        } else {
            return response.status(404).send({
                message: `Patient with ID ${id} not found`
            });
        }

    } catch (error) {
        console.log(error);

        return response.status(500).send({
            message: "Something Went Wrong"
        });
    }
}



export async function updatePatient(request, response) {
    try {
        const { id } = request.params;

        const user_id = request.user.userId;
        const role = request.user.role;

        const {
            hospital_id,
            patient_name,
            room_number,
            admission_date,
            discharge_date
        } = request.body;

        if (!patient_name || !admission_date || !hospital_id) {
            return response.status(400).send({
                message: "Patient Name, Admission Date and Hospital ID are required"
            });
        }

        // Check hospital existence
        const checkHospital = `
            SELECT hospital_id FROM hospitals
            WHERE hospital_id = ?
        `;

        const [hospital] = await sqlConnectionPool.query(
            checkHospital,
            [hospital_id]
        );

        if (hospital.length === 0) {
            return response.status(404).send({
                message: "Hospital not found"
            });
        }

        let updateQuery;
        let values;

        if (role === "admin") {
            updateQuery = `
                UPDATE patients
                SET hospital_id = ?, patient_name = ?, room_number = ?,
                    admission_date = ?, discharge_date = ?
                WHERE patient_id = ?
            `;

            values = [hospital_id, patient_name, room_number || null, admission_date, discharge_date || null, id];

        } else if (role === "user") {
            updateQuery = `
                UPDATE patients
                SET hospital_id = ?, patient_name = ?, room_number = ?,
                    admission_date = ?, discharge_date = ?
                WHERE patient_id = ? AND user_id = ?
            `;

            values = [hospital_id, patient_name, room_number || null, admission_date, discharge_date || null, id, user_id];
        }

        const [result] = await sqlConnectionPool.query(
            updateQuery,
            values
        );

        if (result.affectedRows === 0) {
            return response.status(404).send({
                message: "Patient not found"
            });
        }

        return response.status(200).send({
            message: "Patient Updated Successfully",
            patientId: id
        });

    } catch (error) {
        console.log(error);

        if (error.code === "ER_NO_REFERENCED_ROW_2") {
            return response.status(400).send({
                message: "Invalid database reference"
            });
        }

        return response.status(500).send({
            message: "Something Went Wrong"
        });
    }
};


export async function deletePatient(request, response) {
  try {
    const { id } = request.params;
    const userId = request.user.userId;
    const role = request.user.role;

    let query = "SELECT * FROM patients WHERE patient_id = ?";
    const [patient] = await sqlConnectionPool.query(query, [id]);

    if (patient.length === 0) {
      return response.status(404).send({ message: "Patient not found" });
    }

    if (role === "user" && patient[0].user_id !== userId) {
      return response.status(404).send({ message: "Patient not found" });
    }

    query = "DELETE FROM patients WHERE patient_id = ?";
    await sqlConnectionPool.query(query, [id]);

    return response.status(200).send({ message: "Patient deleted successfully" });
  } catch (error) {
    console.log(error);

    if (error.code === "ER_ROW_IS_REFERENCED_2" || error.code === "ER_ROW_IS_REFERENCED") {
      return response.status(409).send({ message: "Cannot delete this patient because related records exist" });
    }

    return response.status(500).send({ message: "Something went wrong" });
  }
}
