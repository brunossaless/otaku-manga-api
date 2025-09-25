"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppController = void 0;
const common_1 = require("@nestjs/common");
const app_service_1 = require("./app.service");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const user_schema_1 = require("./schemas/user.schema");
const bcrypt_1 = require("bcrypt");
const jwt_1 = require("@nestjs/jwt");
const jwt_auth_guard_1 = require("./auth/jwt-auth.guard");
const axios_1 = __importDefault(require("axios"));
let AppController = class AppController {
    appService;
    userModel;
    jwtService;
    constructor(appService, userModel, jwtService) {
        this.appService = appService;
        this.userModel = userModel;
        this.jwtService = jwtService;
    }
    getHello() {
        return { msg: this.appService.getHello() };
    }
    async getUserById(id) {
        try {
            const user = await this.userModel.findById(id, '-password').lean();
            if (!user) {
                throw new common_1.HttpException('Usuário não encontrado!', common_1.HttpStatus.NOT_FOUND);
            }
            return { user };
        }
        catch (error) {
            if (error instanceof common_1.HttpException)
                throw error;
            throw new common_1.HttpException('Erro no servidor!', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async register(body) {
        const { name, email, password, confirmpassword } = body;
        if (!name || !email || !password || password !== confirmpassword) {
            throw new common_1.HttpException('Dados inválidos!', common_1.HttpStatus.UNPROCESSABLE_ENTITY);
        }
        try {
            const userExists = await this.userModel.findOne({ email }).lean();
            if (userExists) {
                throw new common_1.HttpException('Usuário já existe!', common_1.HttpStatus.UNPROCESSABLE_ENTITY);
            }
            const passwordHash = await (0, bcrypt_1.hash)(password, 12);
            const user = new this.userModel({ name, email, password: passwordHash });
            await user.save();
            return { msg: 'Usuário criado com sucesso!' };
        }
        catch (error) {
            if (error instanceof common_1.HttpException)
                throw error;
            throw new common_1.HttpException('Erro no servidor!', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async login(body) {
        const { email, password } = body;
        if (!email || !password) {
            throw new common_1.HttpException('Dados inválidos!', common_1.HttpStatus.UNPROCESSABLE_ENTITY);
        }
        try {
            const user = await this.userModel.findOne({ email });
            if (!user) {
                throw new common_1.HttpException('Usuário não encontrado!', common_1.HttpStatus.UNPROCESSABLE_ENTITY);
            }
            const checkPassword = await (0, bcrypt_1.compare)(password, user.password);
            if (!checkPassword) {
                throw new common_1.HttpException('Senha inválida!', common_1.HttpStatus.UNAUTHORIZED);
            }
            const token = this.jwtService.sign({ id: user._id });
            return { msg: 'Autenticação realizada com sucesso!', token };
        }
        catch (error) {
            if (error instanceof common_1.HttpException)
                throw error;
            throw new common_1.HttpException('Erro no servidor!', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async getManga(title, limit, includes) {
        try {
            const params = {
                title,
                limit: limit ?? '4',
                includes: includes ?? ['cover_art'],
            };
            const response = await axios_1.default.get('https://api.mangadex.org/manga', {
                params,
                headers: { 'Content-Type': 'application/json' },
            });
            return response.data;
        }
        catch {
            throw new common_1.HttpException('Erro ao buscar mangas!', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
};
exports.AppController = AppController;
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Object)
], AppController.prototype, "getHello", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)('user/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AppController.prototype, "getUserById", null);
__decorate([
    (0, common_1.Post)('auth/register'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AppController.prototype, "register", null);
__decorate([
    (0, common_1.Post)('auth/login'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AppController.prototype, "login", null);
__decorate([
    (0, common_1.Get)('manga'),
    __param(0, (0, common_1.Query)('title')),
    __param(1, (0, common_1.Query)('limit')),
    __param(2, (0, common_1.Query)('includes')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], AppController.prototype, "getManga", null);
exports.AppController = AppController = __decorate([
    (0, common_1.Controller)(),
    __param(1, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __metadata("design:paramtypes", [app_service_1.AppService,
        mongoose_2.Model,
        jwt_1.JwtService])
], AppController);
//# sourceMappingURL=app.controller.js.map