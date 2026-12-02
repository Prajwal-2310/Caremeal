import { sqlConnectionPool } from "../config/DBConfig.js";

export async function addMeal(request, response) {

    try {
        const { kitchen_id, meal_name, category, description, dietary_tags, price } = request.body;

        if (!kitchen_id || !meal_name || !category || price === undefined || price === null) {
            return response.status(400).send({
                message: "Kitchen ID, Meal Name, Category and Price are required"
            });
        };

        const allowedCategory = ["breakfast", "lunch", "dinner", "juice", "snacks", "other"];
        const normalizedCategory = category === "others" ? "other" : category;

        if (!allowedCategory.includes(normalizedCategory)) {
            return response.status(400).send({
                message: "Invalid meal category"
            });
        }

        if (isNaN(price) || Number(price) < 0) {
            return response.status(400).send({
                message: "Price must be a valid non-negative number"
            });
        };

        const checkQuery = `select kitchen_id from kitchens where kitchen_id = ? AND 
                    status = 'approved'`;

        const [kitchen] = await sqlConnectionPool.query(checkQuery, [kitchen_id]);

        if (kitchen.length === 0) {
            return response.status(404).send({
                message: "Approved kitchen not found"
            });
        };

        const insertQuery = `insert into meals (kitchen_id, meal_name, category, description,
             dietary_tags, price) values(?,?,?,?,?,?)` ;

        const [result] = await sqlConnectionPool.query(insertQuery, [kitchen_id, meal_name, normalizedCategory,
            description || null, dietary_tags || null, price]);

        return response.status(201).send({
            message: "Meal Added Successfully",
            mealId: result.insertId
        });
    } catch (error) {
        console.log(error);

        return response.status(500).send({
            message: "Something Went Wrong"
        });
    }
};

export async function getAllMeals(request, response) {
    try {
        const role = request.user.role;

        let fetchQuery;

        if (role === "admin") {
            fetchQuery = `
                SELECT * FROM meals`;
        } else {
            fetchQuery = `SELECT m.* FROM meals m INNER JOIN kitchens k
                ON m.kitchen_id = k.kitchen_id
                WHERE k.status = 'approved'
                AND m.availability = 1
            `;
        }

        const [result] = await sqlConnectionPool.query(fetchQuery);

        return response.status(200).send({
            message: "Meals Fetched Successfully",
            meals: result
        });

    } catch (error) {
        console.log(error);

        return response.status(500).send({
            message: "Something Went Wrong"
        });
    }
};


export async function getMealById(request, response) {
    try {
        const { id } = request.params;
        const role = request.user.role;

        let fetchQuery;

        if (role === "admin") {
            fetchQuery = `SELECT * FROM meals WHERE meal_id = ?`;
        } else {
            fetchQuery = `
                SELECT m.* FROM meals m INNER JOIN kitchens k
                ON m.kitchen_id = k.kitchen_id
                WHERE m.meal_id = ?
                AND k.status = 'approved'
                AND m.availability = 1
            `;
        }

        const [result] = await sqlConnectionPool.query(fetchQuery, [id]);

        if (result.length === 0) {
            return response.status(404).send({
                message: "Meal not found"
            });
        }

        return response.status(200).send({
            message: "Meal Fetched Successfully",
            meal: result[0]
        });

    } catch (error) {
        console.log(error);

        return response.status(500).send({
            message: "Something Went Wrong"
        });
    }
};



export async function updateMeal(request, response) {
    try {
        const { id } = request.params;

        const {kitchen_id, meal_name, category, description, dietary_tags, price, availability
        } = request.body;

        if (
            !kitchen_id || !meal_name || !category || price === undefined || price === null ||
            availability === undefined
        ) {
            return response.status(400).send({
                message: "All required meal fields must be provided"
            });
        }

        const allowedCategories = [
            "breakfast", "lunch", "dinner", "juice", "snacks", "other"
        ];

        if (!allowedCategories.includes(category)) {
            return response.status(400).send({
                message: "Invalid meal category"
            });
        }

        if (
            price === "" ||
            !Number.isFinite(Number(price)) ||
            Number(price) < 0
        ) {
            return response.status(400).send({
                message: "Price must be a valid non-negative number"
            });
        }

        if (![0, 1].includes(Number(availability))) {
            return response.status(400).send({
                message: "Availability must be 0 or 1"
            });
        }

        
        const checkMealQuery = `
            SELECT meal_id FROM meals
            WHERE meal_id = ?
        `;

        const [meal] = await sqlConnectionPool.query(
            checkMealQuery,
            [id]
        );

        if (meal.length === 0) {
            return response.status(404).send({
                message: "Meal not found"
            });
        }

        
        const checkKitchenQuery = `
            SELECT kitchen_id FROM kitchens
            WHERE kitchen_id = ? AND status = 'approved'
        `;

        const [kitchen] = await sqlConnectionPool.query(
            checkKitchenQuery,
            [kitchen_id]
        );

        if (kitchen.length === 0) {
            return response.status(404).send({
                message: "Approved kitchen not found"
            });
        }

        const updateQuery = `UPDATE meals SET kitchen_id = ?, meal_name = ?, category = ?, description = ?, dietary_tags = ?, price = ?,availability = ?
            WHERE meal_id = ? `;

        await sqlConnectionPool.query(updateQuery, [
            kitchen_id, meal_name, category, description || null, dietary_tags || null,
            price, Number(availability),id
        ]);

        return response.status(200).send({
            message: "Meal Updated Successfully",
            mealId: id
        });

    } catch (error) {
        console.log(error);

        return response.status(500).send({
            message: "Something Went Wrong"
        });
    }
};

export async function deleteMeal(request, response) {
    try {
        const { id } = request.params;

        const checkQuery = `SELECT meal_id FROM meals WHERE meal_id = ?`;

        const [meal] = await sqlConnectionPool.query(checkQuery,[id]);

        if (meal.length === 0) {
            return response.status(404).send({
                message: "Meal not found"
            });
        }

        const deleteQuery = `DELETE FROM meals WHERE meal_id = ?`;

        await sqlConnectionPool.query(deleteQuery, [id]);

        return response.status(200).send({
            message: "Meal Deleted Successfully",
            mealId: id
        });

    } catch (error) {
        console.log(error);

        if (error.code === "ER_ROW_IS_REFERENCED_2") {
            return response.status(409).send({
                message: "Meal cannot be deleted because it is used in existing orders"
            });
        }

        return response.status(500).send({
            message: "Something Went Wrong"
        });
    }
}