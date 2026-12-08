# Frontend — Fonti App (Angular)

El backend .NET está en otro repo. Ruta y cómo se conecta: **[BACKEND.md](BACKEND.md)**.

Producción admite un solo turno abierto. El listado muestra fecha, turno y estado, sin la columna de productos. En Ventas, el lápiz abre la venta con `OPERATION.SALE.VIEW` y los campos se editan solo con `OPERATION.SALE.UPDATE`. **Facturar al Contado** (`OPERATION.SALE.CONSOLIDATE`) arma una venta facturada con cantidades de varias ventas al contado sin factura. El alta de un control de salida no permite otro activo de la misma ruta y fecha. La venta guarda el vendedor de la ruta y el listado lo muestra. Un precio 0 se lee Regalía. En la ruta, si da crédito, el talonario marca **Mostrar al crédito** en el precio que se cobra fiado. La orden de compra admite materia prima y compra, pide la ruta y desde Procesando tiene la pestaña Facturas. El gasto de esas facturas se crea al cerrar la orden, con el camión de esa ruta. El listado de facturas muestra el número de la orden y lo abre en otra pestaña. **Ver Orden Proveedor** aparece en Aprobado y no lleva precios. En Gastos, al contado el método de pago abre en Transferencia, no es obligatorio, y el saldo de la factura queda en 0. El basurero usa `OPERATION.EXPENSE.DELETE`. Un producto de tipo Compra pide proveedores igual que la materia prima, y el nombre se guarda en mayúsculas. En el usuario se marca la alerta **Correlativos por vencer**. Reportes incluye ranking de vendedores, productos vendidos, contado/crédito y cantidades por ruta. Finanzas incluye programación de pagos a proveedores (`/payment-schedule`). El detalle está en `BACKEND.md`.

Línea gráfica: **[docs/design-line.md](docs/design-line.md)**.

---

**Edit a file, create a new file, and clone from Bitbucket in under 2 minutes**

When you're done, you can delete the content in this README and update the file with details for others getting started with your repository.

*We recommend that you open this README in another tab as you perform the tasks below. You can [watch our video](https://youtu.be/0ocf7u76WSo) for a full demo of all the steps in this tutorial. Open the video in a new tab to avoid leaving Bitbucket.*

---

## Edit a file

You’ll start by editing this README file to learn how to edit a file in Bitbucket.

1. Click **Source** on the left side.
2. Click the README.md link from the list of files.
3. Click the **Edit** button.
4. Delete the following text: *Delete this line to make a change to the README from Bitbucket.*
5. After making your change, click **Commit** and then **Commit** again in the dialog. The commit page will open and you’ll see the change you just made.
6. Go back to the **Source** page.

---

## Create a file

Next, you’ll add a new file to this repository.

1. Click the **New file** button at the top of the **Source** page.
2. Give the file a filename of **contributors.txt**.
3. Enter your name in the empty file space.
4. Click **Commit** and then **Commit** again in the dialog.
5. Go back to the **Source** page.

Before you move on, go ahead and explore the repository. You've already seen the **Source** page, but check out the **Commits**, **Branches**, and **Settings** pages.

---

## Clone a repository

Use these steps to clone from SourceTree, our client for using the repository command-line free. Cloning allows you to work on your files locally. If you don't yet have SourceTree, [download and install first](https://www.sourcetreeapp.com/). If you prefer to clone from the command line, see [Clone a repository](https://confluence.atlassian.com/x/4whODQ).

1. You’ll see the clone button under the **Source** heading. Click that button.
2. Now click **Check out in SourceTree**. You may need to create a SourceTree account or log in.
3. When you see the **Clone New** dialog in SourceTree, update the destination path and name if you’d like to and then click **Clone**.
4. Open the directory you just created to see your repository’s files.

Now that you're more familiar with your Bitbucket repository, go ahead and add a new file locally. You can [push your change back to Bitbucket with SourceTree](https://confluence.atlassian.com/x/iqyBMg), or you can [add, commit,](https://confluence.atlassian.com/x/8QhODQ) and [push from the command line](https://confluence.atlassian.com/x/NQ0zDQ).