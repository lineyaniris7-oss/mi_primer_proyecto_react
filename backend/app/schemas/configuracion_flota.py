
from pydantic import BaseModel, Field, ConfigDict


# ==========================================
# CREAR CONFIGURACIÓN DE FLOTA
# ==========================================

class ConfiguracionFlotaCreate(BaseModel):
    buses_diarios: int = Field(..., gt=0)
    guias_diarios: int = Field(..., gt=0)
    capacidad_bus: int = Field(..., gt=0)


# ==========================================
# ACTUALIZAR CONFIGURACIÓN DE FLOTA
# ==========================================

class ConfiguracionFlotaActualizar(BaseModel):
    buses_diarios: int | None = Field(None, gt=0)
    guias_diarios: int | None = Field(None, gt=0)
    capacidad_bus: int | None = Field(None, gt=0)


# ==========================================
# RESPUESTA DE CONFIGURACIÓN DE FLOTA
# ==========================================

class ConfiguracionFlotaOut(BaseModel):
    id: int
    buses_diarios: int
    guias_diarios: int
    capacidad_bus: int

    model_config = ConfigDict(from_attributes=True)
