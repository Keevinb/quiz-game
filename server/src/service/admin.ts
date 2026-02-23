import bcrypt from "bcryptjs";
import { AdminModel } from "../db/admin.db.js";
import { HttpError } from "../router/httpError.js";

export class AdminService {
    async login(username: string, password: string): Promise<void> {
        const admin = await AdminModel.findByPk(username);
        if (!(admin && (await bcrypt.compare(password, admin.password))))
            throw new HttpError("Invalid credentials", 401);
    }
}
