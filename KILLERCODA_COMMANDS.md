# Beginner Step-by-Step Guide for Killercoda (Questions 1 & 2)

- **GitHub Repository:** `https://github.com/namrathar-18/ete-cats_vs_dogs.git`
- **Docker Hub Username:** `namrathar18`
- **Docker Image:** `namrathar18/cats-vs-dogs`
- **Environment:** Killercoda Kubernetes Playground (`https://killercoda.com/playgrounds/scenario/kubernetes`)

---

## Step 0: Push the Clean HTML/CSS/JS Project to GitHub (From Your Windows PowerShell)

```powershell
cd "c:\Users\namrp\OneDrive\Desktop\5th Trimester\DevOps\2547234-ETE Question 1 and 2\ete-cats_vs_dogs"

git add -A
git commit -m "Update Cats vs Dogs to pure HTML, CSS, and JS app"
git push -u origin main --force
```

*(Using `--force` cleans out the previous Python commits so your GitHub repository only contains the clean HTML/CSS/JS project.)*

---

## Step 1: Setup Killercoda & Build `v1` and `v2` Docker Images

Open `https://killercoda.com/playgrounds/scenario/kubernetes` and run:

```bash
kubectl get nodes
which docker || (apt-get update && apt-get install -y docker.io && systemctl enable --now docker)
which helm || curl -fsSL https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3 | bash

git clone https://github.com/namrathar-18/ete-cats_vs_dogs.git
cd ete-cats_vs_dogs

echo "<YOUR_DOCKERHUB_PAT>" | docker login -u namrathar18 --password-stdin
docker build --build-arg APP_VERSION=v1.0 -t namrathar18/cats-vs-dogs:v1 .
docker push namrathar18/cats-vs-dogs:v1
docker build --build-arg APP_VERSION=v2.0 -t namrathar18/cats-vs-dogs:v2 .
docker push namrathar18/cats-vs-dogs:v2
```

---

## Question 1.a) Deployment, Scaling & Rolling Update

### Block 1 — Deploy 2 Replicas + Service (`NodePort 30080`)
```bash
kubectl apply -f k8s/deployment.yaml
kubectl apply -f k8s/service.yaml
kubectl rollout status deployment/cats-vs-dogs-deployment
# [SCREENSHOT 1.a-1]
kubectl get deployments
kubectl get pods -o wide
kubectl get svc cats-vs-dogs-service
```

### Block 2 — Scale from 2 to 4 Replicas
```bash
kubectl scale deployment/cats-vs-dogs-deployment --replicas=4
kubectl rollout status deployment/cats-vs-dogs-deployment
# [SCREENSHOT 1.a-2]
kubectl get deployments
kubectl get pods -o wide
```

### Block 3 — Rolling Update to `v2` & Verify Accessibility
```bash
kubectl set image deployment/cats-vs-dogs-deployment cats-vs-dogs=namrathar18/cats-vs-dogs:v2
kubectl rollout status deployment/cats-vs-dogs-deployment
# [SCREENSHOT 1.a-3]
kubectl rollout history deployment/cats-vs-dogs-deployment
kubectl describe deployment cats-vs-dogs-deployment | grep -i image
curl -s http://localhost:30080/health
```

**Browser `[SCREENSHOT 1.a-4]`:** In Killercoda top-right menu (**☰ -> Traffic / Ports**) -> open port **`30080`**, click **Vote for Cats / Dogs**, and screenshot **`Version: v2.0`**.

---

## Question 1.b) Job, CronJob, ConfigMap, Secret & Helm

### Block 4 — One-Time Job
```bash
kubectl apply -f k8s/job.yaml
kubectl wait --for=condition=complete job/cats-vs-dogs-seed-job --timeout=60s
# [SCREENSHOT 1.b-1]
kubectl get jobs
kubectl logs job/cats-vs-dogs-seed-job
```

### Block 5 — Scheduled CronJob (every 2 minutes)
```bash
kubectl apply -f k8s/cronjob.yaml
echo "Waiting ~2 minutes for CronJob to trigger..."
sleep 125
# [SCREENSHOT 1.b-2]
kubectl get cronjobs
kubectl get jobs
```

### Block 6 — ConfigMap & Secret Injection
```bash
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/secret.yaml
kubectl apply -f k8s/deployment-configured.yaml
kubectl rollout status deployment/cats-vs-dogs-deployment
kubectl get configmap cats-vs-dogs-config
kubectl get secret cats-vs-dogs-secret
curl -s http://localhost:30080/config.js
```

### Block 7 — Helm Install & Upgrade (`NodePort 30081`)
```bash
helm install cats-vs-dogs-release ./helm/cats-vs-dogs
kubectl rollout status deployment/cats-vs-dogs-release-cats-vs-dogs
helm list

helm upgrade cats-vs-dogs-release ./helm/cats-vs-dogs \
  --set config.welcomeMessage="Updated via Helm Upgrade!" \
  --set replicaCount=3
kubectl rollout status deployment/cats-vs-dogs-release-cats-vs-dogs

# [SCREENSHOT 1.b-3]
helm list
helm history cats-vs-dogs-release
curl -s http://localhost:30081/config.js
```

*(Optional cleanup before Q2: `helm uninstall cats-vs-dogs-release`)*

---

## Question 2.a) GitHub Actions CI/CD Pipeline

1. **Add GitHub Secrets:**
   - Open `https://github.com/namrathar-18/ete-cats_vs_dogs` -> **Settings -> Secrets and variables -> Actions -> New repository secret**:
     - `DOCKERHUB_USERNAME` = `namrathar18`
     - `DOCKERHUB_TOKEN` = `<YOUR_DOCKERHUB_PAT>`
2. **Start Self-Hosted Runner in Killercoda Tab 2 (`+`):**
   - Repo -> **Settings -> Actions -> Runners -> New self-hosted runner -> Linux -> x64**.
   - In Tab 2:
     ```bash
     mkdir -p ~/actions-runner && cd ~/actions-runner
     export RUNNER_ALLOW_RUNASROOT="1"
     ```
   - Paste the download + `./config.sh --url ... --token ...` commands from GitHub (add `--unattended`), then run:
     ```bash
     ./run.sh
     ```
3. **Trigger Pipeline in Killercoda Tab 1:**
   ```bash
   cd ~/ete-cats_vs_dogs
   git config user.name "namrathar-18"
   git config user.email "YOUR_GITHUB_EMAIL"
   sed -i 's/Vote for your favourite companion!/Vote for your favourite companion - Updated via CI\/CD!/' app/index.html
   git add app/index.html
   git commit -m "Trigger CI/CD pipeline"
   git push https://YOUR_GITHUB_PAT@github.com/namrathar-18/ete-cats_vs_dogs.git main
   ```
4. **Screenshots:**
   - **`2.a-1`:** GitHub **Actions** green pipeline (`Build & Test Application` -> `Publish Image to Docker Hub` -> `Deploy to Kubernetes`).
   - **`2.a-2`:** Docker Hub (`https://hub.docker.com/r/namrathar18/cats-vs-dogs/tags`) showing new version tag + `latest`.
   - **`2.a-3`:** `kubectl get deployments && kubectl get pods -l app=cats-vs-dogs -o wide && kubectl describe deployment cats-vs-dogs-deployment | grep -i image`
   - **`2.a-4`:** Refresh port `30080` in browser showing updated app.

---

## Question 2.b) Prometheus, Alertmanager & Grafana

### Block 8 — Deploy Monitoring Stack
```bash
kubectl apply -f monitoring/namespace.yaml
kubectl apply -f monitoring/kube-state-metrics.yaml
kubectl apply -f monitoring/alertmanager.yaml
kubectl apply -f monitoring/prometheus.yaml
kubectl apply -f monitoring/grafana.yaml
kubectl get pods -n monitoring -w
```
*(Press `Ctrl + C` once all 5 pods show `1/1 Running`.)*

### Block 9 — Generate Traffic & Open Dashboards
```bash
for i in $(seq 1 40); do
  curl -s http://localhost:30080/ > /dev/null
done
```
Open Killercoda **Traffic / Ports**:
- **`30300`** -> Grafana (`admin` / `admin` -> **Dashboards** -> **`Cats vs Dogs - Application & Kubernetes Monitoring`**) -> **`[SCREENSHOT 2.b-1]`**
- **`30090`** -> Prometheus (**Status -> Targets** all `UP`)
- **`30093`** -> Alertmanager

### Block 10 — Simulate High Traffic & Application Outage
```bash
# 1) High HTTP request rate burst
for i in $(seq 1 150); do curl -s http://localhost:30080/ > /dev/null & done
wait

# 2) Simulate total app outage
kubectl scale deployment/cats-vs-dogs-deployment --replicas=0
sleep 35

# 3) Verify Alertmanager webhook notification logs [SCREENSHOT 2.b-2]
kubectl logs -n monitoring -l app=webhook-receiver --tail=40
```
- **`[SCREENSHOT 2.b-3]`:** Prometheus (`30090`) -> **Alerts** showing `CatsVsDogsAppDown` & `CatsVsDogsPodUnavailable` **FIRING**.
- **`[SCREENSHOT 2.b-4]`:** Alertmanager (`30093`) showing active alerts.
- **`[SCREENSHOT 2.b-5]`:** Grafana (`30300`) showing **Pod Availability = 0**.

### Block 11 — Restore Application
```bash
kubectl scale deployment/cats-vs-dogs-deployment --replicas=2
kubectl rollout status deployment/cats-vs-dogs-deployment
```
