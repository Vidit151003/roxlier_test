"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const app_module_1 = require("./app.module");
const seed_1 = require("./seed");
const typeorm_1 = require("typeorm");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.enableCors({ origin: 'http://localhost:5173', credentials: true });
    app.useGlobalPipes(new common_1.ValidationPipe({ whitelist: true }));
    await app.init();
    const ds = app.get(typeorm_1.DataSource);
    await (0, seed_1.seed)(ds);
    await app.listen(process.env.PORT ?? 3001);
    console.log(`Backend running on http://localhost:${process.env.PORT ?? 3001}`);
}
bootstrap();
//# sourceMappingURL=main.js.map