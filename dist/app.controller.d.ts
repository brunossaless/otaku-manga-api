import { AppService } from './app.service';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
import { JwtService } from '@nestjs/jwt';
export declare class AppController {
    private readonly appService;
    private readonly userModel;
    private readonly jwtService;
    constructor(appService: AppService, userModel: Model<UserDocument>, jwtService: JwtService);
    getHello(): {
        msg: string;
    };
    getUserById(id: string): Promise<{
        user: import("mongoose").FlattenMaps<import("mongoose").Document<unknown, {}, User, {}, {}> & User & {
            _id: import("mongoose").Types.ObjectId;
        } & {
            __v: number;
        }> & Required<{
            _id: import("mongoose").Types.ObjectId;
        }>;
    }>;
    register(body: {
        name?: string;
        email?: string;
        password?: string;
        confirmpassword?: string;
    }): Promise<{
        msg: string;
    }>;
    login(body: {
        email?: string;
        password?: string;
    }): Promise<{
        msg: string;
        token: string;
    }>;
    getManga(title?: string, limit?: string, includes?: string | string[]): Promise<{
        result: string;
        data: unknown[];
    }>;
}
