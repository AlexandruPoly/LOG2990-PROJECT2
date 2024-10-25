"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const app_module_1 = require("./app.module");
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const swagger_1 = require("@nestjs/swagger");
const body_parser_1 = require("body-parser");
const const_tile_1 = require("./const/const-tile");
const platform_socket_io_1 = require("@nestjs/platform-socket.io");
const bootstrap = async () => {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.useWebSocketAdapter(new platform_socket_io_1.IoAdapter(app));
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new common_1.ValidationPipe());
    app.enableCors();
    const config = new swagger_1.DocumentBuilder()
        .setTitle('Cadriciel Serveur')
        .setDescription('Serveur du projet de base pour le cours de LOG2990')
        .setVersion('1.0.0')
        .build();
    const document = swagger_1.SwaggerModule.createDocument(app, config);
    swagger_1.SwaggerModule.setup('api/docs', app, document);
    swagger_1.SwaggerModule.setup('', app, document);
    app.use((0, body_parser_1.json)({ limit: '50mb' }));
    app.use((0, body_parser_1.urlencoded)({ extended: true, limit: '50mb' }));
    const port = process.env.PORT || const_tile_1.PORT_NUMBER;
    await app.listen(port);
};
bootstrap();
//# sourceMappingURL=index.js.map