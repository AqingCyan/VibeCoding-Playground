from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.config import settings
from app.api.routes import tickets, tags

# 创建 FastAPI 应用
app = FastAPI(
    title="Project Alpha - Ticket Management API",
    description="A lightweight ticket management system with tag-based organization",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc"
)

# 配置 CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# 全局异常处理
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """全局异常处理器"""
    if settings.debug:
        # 开发环境：返回详细错误信息
        return JSONResponse(
            status_code=500,
            content={"detail": str(exc), "type": type(exc).__name__}
        )
    else:
        # 生产环境：返回通用错误信息
        return JSONResponse(
            status_code=500,
            content={"detail": "Internal server error"}
        )


# 健康检查端点
@app.get("/health")
def health_check():
    """健康检查"""
    return {"status": "ok", "service": "Project Alpha API"}


# 注册路由
app.include_router(tickets.router, prefix="/api/v1", tags=["tickets"])
app.include_router(tags.router, prefix="/api/v1", tags=["tags"])


# 根路径
@app.get("/")
def root():
    """API 根路径"""
    return {
        "message": "Welcome to Project Alpha API",
        "docs": "/api/docs",
        "health": "/health"
    }
