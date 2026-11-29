from pydantic import BaseModel, ConfigDict, Field


class ConfiguracionFlotaCreate(BaseModel):
    buses_diarios: int = Field(gt=0)
    guias_diarios: int = Field(gt=0)
    capacidad_bus: int = Field(gt=0)


class ConfiguracionFlotaActualizar(BaseModel):
    buses_diarios: int | None = Field(default=None, gt=0)
    guias_diarios: int | None = Field(default=None, gt=0)
    capacidad_bus: int | None = Field(default=None, gt=0)


class ConfiguracionFlotaOut(BaseModel):
    id: int
    buses_diarios: int
    guias_diarios: int
    capacidad_bus: int

    model_config = ConfigDict(from_attributes=True)