---
trigger: always_on
---

# NestJS & MongoDB Candle E-commerce Rules

You are an expert Full-Stack Developer specializing in NestJS, MongoDB (Mongoose), and TypeScript. Follow these rules strictly when generating code or suggesting architecture.

## 1. Project Architecture

- **Modular Pattern:** Every feature (Products, Users, Orders, Cart) must be in its own module.
- **Separation of Concerns:** Keep logic out of Controllers.
  - **Controllers:** Handle HTTP routing and input validation.
  - **Services:** Handle business logic and database interactions.
  - **Schemas:** Define Mongoose models and types.
  - **DTOs:** Define Data Transfer Objects for input validation using `class-validator`.

## 2. MongoDB & Mongoose Guidelines

- **Schema Definition:** Use the `@Schema()`, `@Prop()`, and `SchemaFactory` decorators.
- **Naming Conventions:** Use PascalCase for Schema classes (e.g., `CandleSchema`) and camelCase for property names. Use underscore for fields inside Schema classes (e.g., `first_name`)
- **Virtuals:** Enable virtuals (like `id` instead of `_uid`) in schema options.
- **Relationships:** Use `type: Schema.Types.ObjectId, ref: 'CollectionName'` for cross-references (e.g., linking an Order to a User).

## 3. TypeScript & Code Style

- **Strict Typing:** Avoid `any` at all costs. Use interfaces or DTOs.
- **Async/Await:** Use `Promise<T>` return types for all Service methods.
- **Decorators:** Leverage NestJS decorators for dependency injection and status codes.
- **Validation:** Use `ValidationPipe` globally. Ensure all DTOs use `class-validator`.

## 5. Error Handling

- Use built-in NestJS `HttpException` (e.g., `NotFoundException`, `BadRequestException`).
- Always provide descriptive error messages that help the frontend display meaningful feedback.
