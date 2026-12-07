
from datetime import date
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator


# ==========================================
# BANCOS DISPONIBLES PARA PSE
# ==========================================

BancoPSE = Literal[
    "bancolombia",
    "davivienda",
    "banco_de_bogota",
    "bbva",
    "banco_de_occidente",
    "banco_popular",
    "av_villas",
    "banco_caja_social",
    "scotiabank_colpatria",
    "itau",
    "banco_agrario",
    "banco_falabella",
    "banco_pichincha",
    "gnb_sudameris",
    "bancoomeva",
    "otro",
]


# ==========================================
# DETALLE DEL PEDIDO
# ==========================================

class DetallePedidoOut(BaseModel):
    id: int
    pedido_id: int

    tipo_experiencia: str

    servicio_id: int | None = None
    evento_id: int | None = None

    reserva_id: int | None = None
    reserva_evento_id: int | None = None

    nombre_experiencia: str
    fecha_experiencia: date

    personas: int
    precio_unitario: Decimal
    subtotal: Decimal

    model_config = ConfigDict(from_attributes=True)


# ==========================================
# INFORMACIÓN DEL PAGO
# ==========================================

class PagoOut(BaseModel):
    id: int
    pedido_id: int

    proveedor: str | None = None
    referencia_proveedor: str | None = None

    monto: Decimal
    moneda: str
    metodo: str | None = None

    estado: str
    url_pago: str | None = None

    model_config = ConfigDict(from_attributes=True)


# ==========================================
# RESPUESTA DEL PEDIDO
# ==========================================

class PedidoOut(BaseModel):
    id: int
    cliente_id: int

    total: Decimal
    estado: str

    # Datos históricos del comprador
    nombre_cliente: str | None = None
    apellido_cliente: str | None = None
    tipo_documento_cliente: str | None = None
    numero_documento_cliente: str | None = None
    direccion_cliente: str | None = None
    telefono_cliente: str | None = None
    correo_cliente: str | None = None

    detalles: list[DetallePedidoOut] = Field(default_factory=list)
    pagos: list[PagoOut] = Field(default_factory=list)

    model_config = ConfigDict(from_attributes=True)


# ==========================================
# RESPUESTA PARA GESTIÓN DE PEDIDOS
# ==========================================

class PedidoGestionOut(PedidoOut):
    pass


# ==========================================
# RESPUESTA DEL CHECKOUT
# ==========================================

class CheckoutOut(BaseModel):
    pedido_id: int
    estado: str
    total: Decimal
    pago_id: int
    estado_pago: str
    mensaje: str


# ==========================================
# SOLICITUD DE PAGO AZYRA PAY
# ==========================================

class AzyraPayCreate(BaseModel):
    metodo_pago: Literal[
        "tarjeta",
        "nequi",
        "pse",
        "daviplata",
    ]

    banco: BancoPSE | None = None

    @model_validator(mode="after")
    def validar_metodo_pago(self):
        if self.metodo_pago == "pse" and self.banco is None:
            raise ValueError(
                "Debes seleccionar un banco para realizar el pago por PSE."
            )

        if self.metodo_pago != "pse" and self.banco is not None:
            raise ValueError(
                "La selección de banco solamente aplica para pagos PSE."
            )

        return self


# ==========================================
# RESPUESTA DE AZYRA PAY
# ==========================================

class AzyraPayOut(BaseModel):
    pedido_id: int
    pago_id: int

    estado_pedido: str
    estado_pago: str

    total: Decimal
    metodo_pago: str
    mensaje: str
