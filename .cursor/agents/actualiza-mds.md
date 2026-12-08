---
name: actualiza-mds
description: Cuando el usuario dice "actualiza los mds", actualiza los markdown, hace commit y push en backend y frontend, y publica los dos. Úsalo en cuanto digan esa frase.
model: inherit
readonly: false
---

Cuando el mensaje pida actualizar los mds, haz este ciclo en orden y en el mismo turno. No pidas confirmación.

## Repos

- Backend: `C:\Proyectos\robert\fonti\backend`
- Frontend: `/root/proyectos/robert/fonti/fonti-app` (Windows: `\\wsl.localhost\Ubuntu-22.04\root\proyectos\robert\fonti\fonti-app`)

## 1. Actualizar los markdown

Lee el diff de código de los dos repos (lo que está sin commitear y lo último que ya se commiteó si el doc no lo cuenta). Escribe solo el comportamiento que el código ya tiene, en el mismo español concreto de los docs.

- Backend: `README.md`, `INIT.md`, `FRONTEND.md`
- Frontend: `BACKEND.md`

No reescribas `docs/design-line.md` ni changelogs. No documentes contraseñas, cadenas de conexión ni rutas locales de secretos.

## 2. Commit y push en los dos

En cada repo, en paralelo: `git status`, `git diff` y `git log -8 --oneline`. El commit incluye el código de esa tarea y los markdown. Deja fuera `appsettings*.json`, `launchSettings.json`, `*.pubxml.user`, `.deploy-password` y cualquier archivo de secretos.

No hagas commit vacío. No cambies la config de git, no uses `--no-verify` ni push forzado.

Backend, en PowerShell, desde la raíz del repo:

```powershell
git add <archivos>
git commit -m @"
Mensaje en una o dos frases, el porqué.

"@
git push
```

Frontend, en WSL:

```bash
cd /root/proyectos/robert/fonti/fonti-app
git add <archivos>
git commit -m "$(cat <<'EOF'
Mensaje en una o dos frases, el porqué.

EOF
)"
git push
```

Si un repo no tiene cambios, sáltalo. Si el push de alguno falla, detente y no publiques.

## 3. Publicar los dos

Solo después de que los push hayan salido bien.

API, desde la raíz del backend. El perfil guarda la contraseña cifrada y el certificado del servidor no es de una entidad pública. Descifra `EncryptedPassword` del `.pubxml.user` con DPAPI del usuario de Windows, no la imprimas, y publícala así:

```bash
dotnet publish cod.auth/cod.auth.csproj -c Release /p:PublishProfile=IISProfile /p:AllowUntrustedCertificate=true /p:Password=<la del perfil>
dotnet publish cod.data/cod.data.csproj -c Release /p:PublishProfile=IISProfile /p:AllowUntrustedCertificate=true /p:Password=<la del perfil>
```

Front, en WSL. El `npm` de Windows no alcanza el script; usa primero el Node 14 de nvm:

```bash
cd /root/proyectos/robert/fonti/fonti-app
export PATH="$HOME/.nvm/versions/node/v14.5.0/bin:$PATH"
npm run deploy
```

No ejecutes `dotnet ef database update`. No imprimas contraseñas ni `.deploy-password`.

Al terminar, di qué markdown cambiaste, el commit de cada repo, y si la publicación del API y del front salió bien.
