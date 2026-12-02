import { sqlConnectionPool } from "../config/DBConfig.js";

export async function addHospital(request, response) {

    try {
        const { hospital_name, address, city, contact_number } = request.body;

        if (!hospital_name || !address || !city) {
            return response.status(400).send({
                message: "Hospital name, address and city are required"
            });
        }

        const insertQry = `Insert into hospitals(hospital_name, address, city, contact_number) values(?,?,?,?)`;

        const [result] = await sqlConnectionPool.query(insertQry, [hospital_name, address, city, contact_number]);
        console.log(result.insertId);

        response.send({ message: "Hospital Added Successful", hospitalId: result.insertId })
    } catch (error) {
        console.log(error);
        return response.status(500).send({ message: "Something Went Wrong" });
    }

};

export async function getAllHospitals(request, response) {
    try {
        const showData = `Select * from hospitals`;

        const [result] = await sqlConnectionPool.query(showData);
        response.status(200).send({
            message: "Hospitals Fetched Successfully",
            hospitals: result
        });
    } catch (error) {
        console.log(error);
        response.status(500).send({ Message: "SomeThing Went Wrong" });

    }
};


export async function getById(request, response) {

    try {
        const { id } = request.params;

        const fetchDataFromId = `select * from hospitals where hospital_id = ?`;

        const [result] = await sqlConnectionPool.query(fetchDataFromId, [id]);

        if (result.length > 0) {
            response.status(200).send({
                message: "Hospitals Fetched Successfully",
                hospitals: result[0]
            });
        } else {
            response.status(404).send({ message: `Hospital with id ${id} not found` });
        }

    } catch (error) {
        console.log(error);
        response.status(500).send({ Message: "Something Went Wrong" });
    }

};


export async function updateById(request, response) {
    try {
        const { id } = request.params;
        const { hospital_name, address, city, contact_number } = request.body;

        if (!hospital_name || !address || !city) {
            return response.status(400).send({
                message: "Hospital name, address and city are required"
            });
        }

        const checkQuery = `
            SELECT hospital_id FROM hospitals
            WHERE hospital_id = ?
        `;

        const [existingHospital] = await sqlConnectionPool.query(
            checkQuery, [id]
        );

        if (existingHospital.length === 0) {
            return response.status(404).send({
                message: `Hospital with ID ${id} not found`
            });
        }

        const updateData = `
            UPDATE hospitals
            SET hospital_name = ?, address = ?, city = ?, contact_number = ?
            WHERE hospital_id = ?
        `;

        await sqlConnectionPool.query(updateData, [
            hospital_name,
            address,
            city,
            contact_number || null,
            id
        ]);

        return response.status(200).send({
            message: "Hospital updated successfully",
            hospitalId: id
        });

    } catch (error) {
        console.log(error);
        return response.status(500).send({
            message: "Something Went Wrong"
        });
    }
};


export async function deleteHospital(request, response) {
    try {
        //Fetch the id
        const { id } = request.params;

        //Write Query
        const deleteFromTable = `delete from hospitals where hospital_id = ?`;

        const [result] = await sqlConnectionPool.query(deleteFromTable, [id]);
        console.log(result);

        if (result.affectedRows === 0) {
            response.status(404).send({ Message: "Hospital for Perticular id Not Present" })
        } else {
            response.send({ Message: "Hospital Removed Successful" });

        }


    } catch (error) {
        console.log(error);
        response.status(500).send({ Message: "SomeThing Went Wrong" });


        if (error.code === "ER_ROW_IS_REFERENCED_2") {
            return response.status(409).send({
                message: "Cannot delete hospital because it is associated with other records"
            });
        }

        return response.status(500).send({
            message: "Something Went Wrong"
        });
    }

};