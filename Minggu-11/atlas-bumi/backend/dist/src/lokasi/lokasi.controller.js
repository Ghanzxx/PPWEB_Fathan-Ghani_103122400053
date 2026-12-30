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
Object.defineProperty(exports, "__esModule", { value: true });
exports.LokasiController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const lokasi_service_1 = require("./lokasi.service");
const create_lokasi_dto_1 = require("./dto/create-lokasi.dto");
const update_lokasi_dto_1 = require("./dto/update-lokasi.dto");
let LokasiController = class LokasiController {
    constructor(lokasiService) {
        this.lokasiService = lokasiService;
    }
    create(dto) {
        return this.lokasiService.create(dto);
    }
    findAll(kategori, favorit) {
        return this.lokasiService.findAll(kategori, favorit);
    }
    getStats() {
        return this.lokasiService.getStats();
    }
    findOne(id) {
        return this.lokasiService.findOne(id);
    }
    update(id, dto) {
        return this.lokasiService.update(id, dto);
    }
    remove(id) {
        return this.lokasiService.remove(id);
    }
};
exports.LokasiController = LokasiController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_lokasi_dto_1.CreateLokasiDto]),
    __metadata("design:returntype", void 0)
], LokasiController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('kategori')),
    __param(1, (0, common_1.Query)('favorit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], LokasiController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('stats'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], LokasiController.prototype, "getStats", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], LokasiController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, update_lokasi_dto_1.UpdateLokasiDto]),
    __metadata("design:returntype", void 0)
], LokasiController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], LokasiController.prototype, "remove", null);
exports.LokasiController = LokasiController = __decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Controller)('lokasi'),
    __metadata("design:paramtypes", [lokasi_service_1.LokasiService])
], LokasiController);
//# sourceMappingURL=lokasi.controller.js.map