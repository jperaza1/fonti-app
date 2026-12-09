# Backend de este frontend

La API de Fonti **no vive en este repo**. Está en otro proyecto (.NET).

## Dónde está

| Desde | Ruta |
|-------|------|
| **Windows** | `C:\Proyectos\robert\fonti\backend` |
| **WSL** | `/mnt/c/Proyectos/robert/fonti/backend` |

Repo / carpeta: `backend`. Solución: `cod.base.template.sln`.  
Guía inversa (este front visto desde el API): `FRONTEND.md` dentro de ese proyecto.  
Onboarding del API: `INIT.md` y `README.md` en el backend.

## Hosts

| Host | Proyecto | Puerto por defecto | Rol |
|------|----------|--------------------|-----|
| Auth | `cod.auth` | **5000** (IIS Express: **44390**) | Login, usuarios, tenants, roles |
| Data | `cod.data` | **5001** (IIS Express: **44367**) | Negocio: ventas, gastos, catálogos, distribuidores |

Ambos usan la misma base y el mismo JWT.

## Cómo apunta este front al API

`src/environments/environment.ts` → `configUrl: './assets/config.local.json'`.

```json
{
  "data": "https://localhost:44367/api/v2/",
  "auth": "https://localhost:44390/api/v2/"
}
```

Si levantas con `dotnet run` (Kestrel), cambia esas URLs a `http://localhost:5001/api/v2/` y `http://localhost:5000/api/v2/`.

Contrato: `api/v2/{Controller}/{Action}`. Los services (`*.service.ts`) concatenan `this._config.config.data` + `Controller/Action`.

## Módulos que se espejan

| Frontend (`src/app/views`) | Backend (`cod.application` + `cod.data/Controllers`) |
|----------------------------|------------------------------------------------------|
| `data/route` | `Route` |
| `data/distributor` | `Distributor` |
| `data/product`, `vendor`, `customer`, `truck` | `Product`, `Vendor`, `Customer`, `Truck` |
| `operation/unit-of-measure`, `operation/product-recipe` | `UnitOfMeasure`, `ProductRecipe` |
| `operation/inventory`, `operation/kardex`, `operation/production`, `operation/warehouse-transfer` | `Kardex`, `Production`, `WarehouseTransfer` |
| `operation/sale`, `expense`, `invoice`, `payment`, `payment-schedule` | `Sale`, `Expense`, `Invoice`, `Payment`, `PaymentSchedule` |
| `operation/purchase-order` | `PurchaseOrder`, `PriceApproval` |
| `auth/user` | Users (`cod.auth`) |

Permisos del menú (`page-menus.ts`) son roles Identity y viven en `AspNetRoles`. **Inventario** agrupa inventario, producción, kardex, recetas y unidades de medida. **Ordenes de Compra** es un ítem de primer nivel (`OPERATION.PURCHASE_ORDER`). El reporte de órdenes y el de gastos cuelgan de **Reportes**. La solicitud de precios no va en el menú.

El listado de producción muestra fecha, turno y estado. El ojo abre el turno en solo lectura: fecha, turno y líneas. En el web no se abre, no se cierra, no se anula ni se agregan líneas. Eso queda en el API y en la tablet. `Production/Create` sin `productionShiftId` abre un turno nuevo; si esa fecha ya tiene ese tipo, abierto, cerrado o anulado, responde error y no crea otro. Con el id, la línea entra a ese turno si sigue abierto. Solo puede haber un turno abierto. **Cerrar turno** (`Production/CloseShift`) conserva el inventario. Anular (`CancelShift`) revierte la bodega Producción; un turno cerrado no se anula. La materia prima sale de esa bodega y el producto terminado se queda ahí. La pérdida se escribe en la fila del producto y solo lista la materia prima de la receta. La cantidad de producción son unidades terminadas. Sin la casilla Por paquete, el consumo es `unidades × cantidad × unidades por paquete ÷ produce`; con la casilla, es `unidades × cantidad`.

Transferencias (`warehouse-transfer`) en el web es consulta. El filtro es fecha de inicio y fin y abre en el día de hoy. Buscar llama a `WarehouseTransfer/GetAll` con `dateFrom` y `dateTo` (`yyyy-MM-dd`). El API incluye el día de cada una; si falta un lado, ese lado no filtra. El ojo abre `/warehouse-transfer/view/:id`. Crear, aceptar y rechazar no están en esta pantalla; siguen en el API y en la tablet.

El ítem Kardex del menú pide `OPERATION.KARDEX`. El kardex abre con la fecha de hoy en inicio y fin. `Kardex/GetAll` pasa esas fechas por `DateService.GetCLientLocalTime` (header `Timezone`) e incluye el día de inicio y el de fin.

La orden de compra no pide cafetería. La ruta es obligatoria (`routeId`). El listado la muestra y filtra por ruta: la primera opción es Todas (0). Las líneas salen de `Product/GetByVendor` (materia prima y compra) y guardan `productVendorId`. **Ver Orden** llama a `PurchaseOrder/GetPurchaseOrderFile` y muestra costos. **Ver Orden Proveedor** (`PurchaseOrder/GetPurchaseOrderVendorFile`) solo aparece con la orden en Aprobado y deja producto y cantidad. Los dos PDF usan el encabezado de la factura. El porcentaje inicial es el `taxRate` de ese producto (`0.15` si `Product.Tax` está encendido). **Agregar Impuesto** (`OPERATION.PURCHASE_ORDER.ADD_TAX`) lo pone en `0.15` y **Remover Impuesto** (`OPERATION.PURCHASE_ORDER.REMOVE_TAX`) lo deja en `0`. `PurchaseOrder/Create` guarda ese `taxPercentage` (15 % sobre subtotal menos descuento) y ya no lo recalcula con el flag del producto. **Enviar a Revisión** y **Cerrar Orden** no cambian el estado sin al menos una factura activa con documento (`DocumentId`), sin una línea que no esté pendiente ni recibida parcialmente, o si la suma de `TotalRecived` no coincide con la suma de las facturas a dos decimales. No hay tolerancia. Si no hay factura responde `Por favor debe de ingresar por lo menos una factura`. Si falta el archivo, `Debe de adjuntar un archivo a la factura para poder continuar`. Si los montos no coinciden, `Existe una discrepancia entre el monto recibido y las facturas registradas`. Si **Enviar a Revisión** pasa, entra el inventario. `PURCHASE_ORDER_PRICE_APPROVAL` en `gen.Configurations` decide si un cambio de costo abre solicitud (`true`) o actualiza el costo al recibir (`false` o clave ausente). La pantalla de esa solicitud es `/purchase-order/price-approval/:token`. Con la orden guardada y el estado entre Procesando y Completado, la pestaña **Facturas** usa `Invoice/GetByPurchaseOrder`. **Agregar Factura** (`OPERATION.INVOICE.CREATE`) solo en Procesando: manda el JSON a `Invoice/AddInvoice` con `purchaseOrderId` y `description`. El archivo se sube después, al reabrir la factura. Agregar la factura no crea el gasto. **Cerrar Orden** (de Pendiente de revisión a Completado) crea un gasto por cada factura que todavía no tiene, con la ruta de la orden y el camión activo de esa ruta, categoría Producción y subcategoría Compra de suministros, ligado por `InvoiceId`. El listado de facturas muestra la placa de ese camión y la columna **Orden de Compra**. `Invoice/GetAll` manda `purchaseOrderId` y la referencia. Si hay orden, el número abre `/purchase-order/update/:id` en una pestaña nueva. Si la ruta no está activa, la orden no se cierra. La columna es `operation.PurchaseOrders.RouteId` (`int` nullable), migración `20261207194117_adding-Route-PO`. Borrar usa `OPERATION.INVOICE.DELETE`. Si la factura está pagada o parcialmente pagada, no se borra ni ella ni el gasto y se muestra el error. `operation.ExpenseInvoices` necesita `PurchaseOrderId` y `Description`; esa migración todavía no está generada.

En Gastos, al crear, **Nuevo proveedor** solo se muestra con `DATA.VENDORS.CREATE`. Al editar el gasto no aparece. El **Guardar** del modal de proveedor pide `DATA.VENDORS.CREATE` al crear y `DATA.VENDORS.UPDATE` al editar; sin el permiso no guarda. El basurero del listado usa `OPERATION.EXPENSE.DELETE` y llama a `Expense/Delete`. Si el gasto tiene factura, borra los dos. El permiso está en `AspNetRoles` y no queda asignado a un rol. Al crear un gasto con factura al contado, **Método de pago** abre en Transferencia y no es obligatorio. Si no se elige otro, el pago queda como transferencia. El saldo queda en 0 y ese pago se ve al abrir la factura. A crédito el saldo sigue siendo el total.

En Productos, Materia prima y Compra piden unidad y proveedores. El nombre se guarda en mayúsculas. Venta no pide proveedores. El listado muestra unidad y costo en esos dos tipos.

En Ventas, el lápiz usa `OPERATION.SALE.VIEW` y abre la venta. Si ya existe, ruta, tipo, cliente, fecha y cantidades se habilitan solo con `OPERATION.SALE.UPDATE`; Guardar usa ese mismo permiso. Una venta con factura se puede ver y no se edita. El API es `PUT Sale/Update?id=`. Al abrir una venta se ven las líneas guardadas. Precio 0 se muestra como **Regalía**. Debajo del detalle, **Según control de salida** muestra `dispatchSummary` de `Sale/GetById`: botellones y demás productos vendidos del control de esa ruta y esa fecha (salida + recargas − retorno). Si `hasDispatchControl` es falso, se avisa que no hay control. El campo Vendedor está bloqueado: al elegir la ruta se copia `vendor` y se manda en el alta y en la edición. El listado muestra esa columna. `Sale/GetAll` filtra por ruta cuando `routeId` es mayor a 0. **Facturar al Contado** está en el listado con `OPERATION.SALE.CONSOLIDATE`. Toma la ruta y las fechas del filtro, lista las ventas al contado activas y sin factura, y deja escribir la cantidad de cada producto con precio mayor a 0. El cliente, la cafetería y la fecha son de la venta nueva y de su factura. Sin cafetería no guarda. `POST Sale/GetConsolidateAvailability` trae lo disponible; `POST Sale/Consolidate` descuenta, crea la venta y la factura, y manda `cafeteriaId`. Si no alcanzan los botes, no guarda nada. Si `messageResponse` no es `SUCCESS`, avisa: la factura quedó y el archivo no se subió. El pendiente de facturar pide la misma cafetería y la manda en `InvoiceSale/CreateSaleInvoice`. Si no viene, el API responde `SE REQUIERE LA CAFETERÍA`. El permiso está en el menú de Ventas y en `AspNetRoles`, sin asignarlo a un rol.

En Rutas (`data/route`), el formulario y el listado tienen **Vendedor**. No es obligatorio. `Route/GetAllActive` y `Route/GetAvalible` lo devuelven. El formulario también tiene el switch **Da crédito** (`givesCredit`). Se manda en `Route/Create` y `Route/Update`, y `Route/GetById` lo regresa para dejar el switch como quedó guardado. `Route/GetAll` lo incluye y el listado muestra la columna Crédito (Sí / No). Columna `data.Routes.GivesCredit` (`bit` no nulo, default falso); la migración es `20261107022108_adding-Route-Credit`. Con el switch encendido, el talonario muestra **Mostrar al crédito** al agregar un producto y en la grilla. Ese flag es `showCreditPrice`. No se escribe otro monto: si está marcado, el crédito usa el precio de esa fila. Solo una fila del mismo producto puede quedar marcada. `Route/GetById` y `Route/GetProductRoutePrices` lo traen. Columna `data.ProductRoutePrices.ShowCreditPrice` (`bit` no nulo, default falso). La migración `20261113154500_adding-show-credit-price` la crea y la enciende donde `CreditPrice` ya era mayor a 0. La tablet anterior no lee el flag; la nueva cobra el precio de la fila marcada.

**Reportes** de ventas, además de facturas pendientes:

| Menú | Ruta | Permiso | `report` |
|------|------|---------|----------|
| Ranking de vendedores | `sale/vendor-report` | `OPERATION.SALE.VENDOR_REPORT` | `vendor` |
| Productos vendidos | `sale/product-report` | `OPERATION.SALE.PRODUCT_REPORT` | `product` |
| Contado y crédito | `sale/payment-type-report` | `OPERATION.SALE.PAYMENT_TYPE_REPORT` | `payment` |
| Cantidades por ruta | `sale/route-quantity-report` | `OPERATION.SALE.ROUTE_QUANTITY_REPORT` | — |

El servicio hace `POST Sale/GetChartReport` con `dateFrom`, `dateTo` y `report`. En productos, un clic pide `report: product-price` y `product` con el nombre, y abre la cantidad de botes por precio. Precio 0 se lee Regalía. Los códigos de esas tres gráficas están en `AspNetRoles` y no quedan asignados a un rol. Cantidades por ruta llama a `POST Sale/GetRouteQuantityReport` con `dateFrom` y `dateTo`. La grilla tiene una fila por ruta y su vendedor, una columna por producto con la cantidad vendida en el rango (regalía y venta juntas, sin precio) y una fila Total. No hay columna de fecha. Arriba se listan lunes a domingo de cada semana que toca el rango. El filtro abre en la semana actual. Se exporta a Excel con el botón de la grilla. El permiso está en `AspNetRoles` y no queda asignado a un rol. El control de salida copia el vendedor de la ruta al mismo recuadro de solo lectura del camión. En el retorno, los botes faltantes pueden ser 0. Al crear, si ya hay un control activo de esa ruta en la misma fecha, no se guarda. Uno desactivado no bloquea.

**Programación de pagos** cuelga de Finanzas. El módulo es `operation/payment-schedule`. Rutas: `/payment-schedule`, `/payment-schedule/create` y `/payment-schedule/view/:id`. El servicio llama a `PaymentSchedule/GetAll`, `GetById`, `GetCarryForward`, `Create`, `AddDetails` y `RegisterPayment`. El alta trae los saldos sin pagar. En la programación más reciente se agregan líneas y se guarda el real; **Pagado** lo iguala al monto a pagar (el mayor entre acumulado y proyectado). Permisos en `AspNetRoles`: `OPERATION.PAYMENT_SCHEDULE`, `CREATE`, `VIEW`, `PARTIAL` y `FINISH`. El menú exige el de ver; las acciones no se incluyen unas a otras. La migración es `20261104171141_adding-schedule-payment`.

En Cafeterías, el switch **Factura electrónica** es `usesElectronicInvoice` y nace en falso. `Cafeteria/Create`, `Cafeteria/Update`, `GetAll`, `GetById` y `GetAllActive` lo llevan. La columna es `data.Cafeterias.UsesElectronicInvoice` (`bit` no nulo, default falso), migración `20261209053000_adding-Electronic-Invoice`. Encendido, al facturar se usa el correlativo de esa cafetería, se arma el PDF y se sube como documento. Apagado, la factura de venta sigue igual. Guardar la cafetería no exige correlativo. En Correlativos, la cafetería es obligatoria. `Correlative/Create` y `Correlative/Update` la piden activa. El listado muestra el nombre. La columna es `data.Correlatives.CafeteriaId` (`int` nullable, FK Restrict), migración `20261209050000_adding-Cafeteria-Correlative`. Al facturar se toma el correlativo activo de esa cafetería, vigente en la fecha local y con `Current` menor que `End`. Si no hay, responde `CORRELATIVO NO CONFIGURADO`. Uno sin cafetería no entra hasta que se le asigne. Si la cafetería usa factura electrónica, después de guardar la factura `InvoiceSale/CreateSaleInvoice` y `Sale/Consolidate` suben el PDF con `attachmentType=SALE_INVOICE`. En la factura solo queda `finance.saleInvoices.DocumentId`. `InvoiceSale/GetAll` y `GetById` devuelven `documentId` y `usesElectronicInvoice`. Si ya hay documento, o si la cafetería no usa factura electrónica, no sube otro. Si falla la subida, la factura y el número se quedan. **Guardar documento** (`OPERATION.INVOICE_SALE.PRINT`) llama a `POST InvoiceSale/StoreDocument?id=` y vuelve a intentarlo. Las facturas de gasto y las de la orden no cambian. En el usuario, la grilla de alertas sale de `EnumDefinition`. **Correlativos por vencer** (`CorrelativeExpiring` = 2) cuenta correlativos activos a 30 días o menos de la fecha límite, o con 100 números o menos por usar, y al abrirla muestra la cafetería. Hay que marcarla en el usuario para verla en el inicio. El tipo de usuario `Vendor` (valor 4) se muestra como Vendedor. Al elegirlo, el formulario pide una o más rutas activas. El login las trae en `userAuth.routes` y `AuthenticationService` las guarda en `currentUser.routes`. La columna es `auth.ApplicationUserProfiles.Routes`, migración `20261027045938_adding-route-userprofile`.

## Levantar el API (desde Windows)

```bat
cd C:\Proyectos\robert\fonti\backend
dotnet restore cod.base.template.sln
dotnet ef database update --project cod.persistence --startup-project cod.data
dotnet run --project cod.auth\cod.auth.csproj
dotnet run --project cod.data\cod.data.csproj
```

Swagger Data: `http://localhost:5001/swagger`.
