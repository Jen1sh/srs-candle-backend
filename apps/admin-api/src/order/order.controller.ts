import { Controller, Get, Post, Body, Patch, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from 'y/lib/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'y/lib/auth/guards/roles.guard';
import { Roles } from 'y/lib/auth/decorators/roles.decorator';
import { OrderService } from 'y/lib/order/order.service';
import { UpdateOrderStatusDto } from 'y/lib/order/dtos/update-order-status.dto';
import { RefundOrderDto } from 'y/lib/order/dtos/refund-order.dto';

@ApiTags('Orders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
@Controller('orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Get()
  async findAll(@Query('page') page?: string, @Query('limit') limit?: string) {
    return await this.orderService.findAll(Number(page) || 1, Number(limit) || 10);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return await this.orderService.findOneAdmin(id);
  }

  @Patch(':id/status')
  async updateStatus(@Param('id') id: string, @Body() dto: UpdateOrderStatusDto) {
    return await this.orderService.updateStatus(id, dto);
  }

  @Post(':id/refund')
  async refund(@Param('id') id: string, @Body() dto: RefundOrderDto) {
    return await this.orderService.refund(id, dto);
  }
}
