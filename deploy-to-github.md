# Guía para subir el proyecto a GitHub

## Pasos para crear el repositorio y subir el código

### 1. Inicializar Git (si no está inicializado)

```bash
git init
```

### 2. Agregar todos los archivos

```bash
git add .
```

### 3. Hacer el primer commit

```bash
git commit -m "Initial commit: Shopify + Bsale integration app"
```

### 4. Crear el repositorio en GitHub

Tienes dos opciones:

#### Opción A: Desde la línea de comandos (requiere GitHub CLI)

```bash
# Instalar GitHub CLI si no lo tienes
# Windows: winget install --id GitHub.cli
# O descarga desde: https://cli.github.com/

# Login en GitHub
gh auth login

# Crear el repositorio
gh repo create shopify-bsale-integration --public --source=. --remote=origin --push
```

#### Opción B: Manualmente desde GitHub.com

1. Ve a https://github.com/amaster1306
2. Click en "New repository" (botón verde)
3. Nombre del repositorio: `shopify-bsale-integration`
4. Descripción: "Integración entre Shopify y Bsale para sincronización de productos y generación de documentos tributarios"
5. Selecciona "Public" o "Private" según prefieras
6. NO marques "Initialize this repository with a README" (ya tenemos archivos)
7. Click en "Create repository"

### 5. Conectar con el repositorio remoto (si usaste Opción B)

```bash
git remote add origin https://github.com/amaster1306/shopify-bsale-integration.git
```

### 6. Subir el código

```bash
git branch -M main
git push -u origin main
```

## Verificación

Después de ejecutar estos comandos, tu código estará en:
https://github.com/amaster1306/shopify-bsale-integration

## Comandos adicionales útiles

### Ver el estado de Git
```bash
git status
```

### Ver los archivos que se subirán
```bash
git ls-files
```

### Verificar el repositorio remoto
```bash
git remote -v
```

### Si necesitas hacer cambios después

```bash
git add .
git commit -m "Descripción de los cambios"
git push
```

## Notas importantes

- Asegúrate de que el archivo `.gitignore` esté funcionando correctamente
- NO subas el archivo `.env` con credenciales reales (ya está en .gitignore)
- Verifica que `node_modules/` no se suba (ya está en .gitignore)
