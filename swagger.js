import swaggerJsdoc from "swagger-jsdoc";

export const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Next.js API Documentation",
      version: "1.0.0",
      description: "Auto-generated Swagger for Next.js API routes",
    },
  },
  apis: ["./app/api/**/*.ts", "./app/api/**/*.js"], // Path to your routes
};

export const swaggerSpec = swaggerJsdoc(swaggerOptions);
