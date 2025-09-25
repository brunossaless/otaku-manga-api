import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpException,
  HttpStatus,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AppService } from './app.service';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
import { hash as bcryptHash, compare as bcryptCompare } from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { JwtAuthGuard } from './auth/jwt-auth.guard';
import axios from 'axios';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    private readonly jwtService: JwtService,
  ) {}

  @Get()
  getHello(): { msg: string } {
    return { msg: this.appService.getHello() };
  }

  @UseGuards(JwtAuthGuard)
  @Get('user/:id')
  async getUserById(@Param('id') id: string) {
    try {
      const user = await this.userModel.findById(id, '-password').lean();
      if (!user) {
        throw new HttpException(
          'Usuário não encontrado!',
          HttpStatus.NOT_FOUND,
        );
      }
      return { user };
    } catch (error: unknown) {
      if (error instanceof HttpException) throw error;
      throw new HttpException(
        'Erro no servidor!',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('auth/register')
  @HttpCode(HttpStatus.CREATED)
  async register(
    @Body()
    body: {
      name?: string;
      email?: string;
      password?: string;
      confirmpassword?: string;
    },
  ) {
    const { name, email, password, confirmpassword } = body;
    if (!name || !email || !password || password !== confirmpassword) {
      throw new HttpException(
        'Dados inválidos!',
        HttpStatus.UNPROCESSABLE_ENTITY,
      );
    }
    try {
      const userExists = await this.userModel.findOne({ email }).lean();
      if (userExists) {
        throw new HttpException(
          'Usuário já existe!',
          HttpStatus.UNPROCESSABLE_ENTITY,
        );
      }
      const passwordHash = await bcryptHash(password, 12);
      const user = new this.userModel({ name, email, password: passwordHash });
      await user.save();
      return { msg: 'Usuário criado com sucesso!' };
    } catch (error: unknown) {
      if (error instanceof HttpException) throw error;
      throw new HttpException(
        'Erro no servidor!',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('auth/login')
  async login(
    @Body()
    body: {
      email?: string;
      password?: string;
    },
  ) {
    const { email, password } = body;
    if (!email || !password) {
      throw new HttpException(
        'Dados inválidos!',
        HttpStatus.UNPROCESSABLE_ENTITY,
      );
    }
    try {
      const user = await this.userModel.findOne({ email });
      if (!user) {
        throw new HttpException(
          'Usuário não encontrado!',
          HttpStatus.UNPROCESSABLE_ENTITY,
        );
      }
      const checkPassword = await bcryptCompare(password, user.password);
      if (!checkPassword) {
        throw new HttpException('Senha inválida!', HttpStatus.UNAUTHORIZED);
      }
      const token = this.jwtService.sign({ id: user._id });
      return { msg: 'Autenticação realizada com sucesso!', token };
    } catch (error: unknown) {
      if (error instanceof HttpException) throw error;
      throw new HttpException(
        'Erro no servidor!',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('manga')
  async getManga(
    @Query('title') title?: string,
    @Query('limit') limit?: string,
    @Query('includes') includes?: string | string[],
  ) {
    try {
      const params: Record<string, unknown> = {
        title,
        limit: limit ?? '4',
        includes: includes ?? ['cover_art'],
      };
      const response = await axios.get<{ result: string; data: unknown[] }>(
        'https://api.mangadex.org/manga',
        {
          params,
          headers: { 'Content-Type': 'application/json' },
        },
      );
      return response.data;
    } catch {
      throw new HttpException(
        'Erro ao buscar mangas!',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
