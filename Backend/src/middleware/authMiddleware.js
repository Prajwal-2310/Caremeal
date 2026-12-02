import jwt from "jsonwebtoken";

export function verifyToken(request, response, next) {
    try {
        const authHeader = request.get('Authorization');

    if (authHeader && authHeader.startsWith("Bearer ")) {
        const token = authHeader.split(" ")[1];
        jwt.verify(token, process.env.JWT_SECRET, (error, payload) =>{
            if (error) {
                response.status(401).send({message: "Token is not valid"});
            } else {
                request.user = payload;
                next();
            }
        });
    }else{
        response.status(401).send({message: "Token is Missing"});
    }
    } catch (error) {
        console.log(error);
        return response.status(500).send("Something Went Wrong");
    }
};

export function authorizeRole(...allowedRoles) {
    return function (request, response, next) {
        const role = request.user.role;

        if (allowedRoles.includes(role)) {
            next();
        } else {
            return response.status(403).send({message: "Role is Not Present"});
        }
    }
}

