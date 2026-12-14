# DevOps End Trimester Examination (MCA523-5) — Submission Document (Questions 1 & 2)

- **Programme:** MCA (PG V Trimester)
- **Course:** DevOps (`MCA523-5`)
- **GitHub Repository Link:** https://github.com/namrathar-18/ete-cats_vs_dogs.git
- **Docker Hub Repository Link:** https://hub.docker.com/r/namrathar18/cats-vs-dogs

---

# Question 1.a) Kubernetes Deployment, Service, Scaling & Rolling Update

## Application Source & Dockerfile
- Repository: https://github.com/namrathar-18/ete-cats_vs_dogs.git

### `app/index.html`
```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Cats vs Dogs Web Application</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <div class="container">
    <div class="header">
      <h1 id="app-title">Cats vs Dogs Web Application</h1>
      <span class="badge" id="app-version">Version: __APP_VERSION__</span>
    </div>
    <p class="subtitle" id="welcome-message">Vote for your favourite companion!</p>

    <div class="cards">
      <div class="card">
        <div class="emoji">🐱</div>
        <h2>Team Cats</h2>
        <div class="count" id="cats-count">0</div>
        <p class="fact" id="cat-fact">Cats spend ~70% of their lives sleeping.</p>
        <button class="btn btn-cat" onclick="castVote('cat')">Vote for Cats</button>
      </div>

      <div class="card">
        <div class="emoji">🐶</div>
        <h2>Team Dogs</h2>
        <div class="count" id="dogs-count">0</div>
        <p class="fact" id="dog-fact">Dogs have a sense of smell ~40x stronger than humans.</p>
        <button class="btn btn-dog" onclick="castVote('dog')">Vote for Dogs</button>
      </div>
    </div>

    <div class="progress-wrap">
      <div class="bar-cat" id="bar-cat" style="width: 50%;"></div>
      <div class="bar-dog" id="bar-dog" style="width: 50%;"></div>
    </div>

    <div class="status-msg" id="status-msg">Total Votes: 0</div>

    <div class="actions">
      <button class="btn-secondary" onclick="resetVotes()">Reset Votes</button>
    </div>

    <div class="meta">
      <div><span>Environment</span><strong id="meta-env">production</strong></div>
      <div><span>Config Source</span><strong id="meta-source">Default Image Config</strong></div>
      <div><span>App Stack</span><strong>HTML + CSS + JS (Nginx)</strong></div>
    </div>
  </div>

  <script src="config.js"></script>
  <script src="script.js"></script>
</body>
</html>
```

### `app/style.css`
*(Full stylesheet in GitHub repo: `app/style.css`)*

### `app/script.js`
```javascript
const CAT_FACTS = [
  "Cats spend ~70% of their lives sleeping.",
  "A group of cats is called a clowder.",
  "Cats can rotate their ears 180 degrees.",
  "Cats have five toes on front paws, four on back."
];

const DOG_FACTS = [
  "Dogs have a sense of smell ~40x stronger than humans.",
  "A dog's nose print is as unique as a human fingerprint.",
  "Dogs can learn more than 150 words and gestures.",
  "Three dogs survived the Titanic sinking in 1912."
];

let votes = JSON.parse(localStorage.getItem("cats_vs_dogs_votes")) || { cats: 0, dogs: 0 };

function applyConfig() {
  const cfg = window.APP_CONFIG || {};
  if (cfg.appTitle) {
    document.getElementById("app-title").innerText = cfg.appTitle;
    document.title = cfg.appTitle;
  }
  if (cfg.welcomeMessage) document.getElementById("welcome-message").innerText = cfg.welcomeMessage;
  if (cfg.environment) document.getElementById("meta-env").innerText = cfg.environment;
  if (cfg.configSource) document.getElementById("meta-source").innerText = cfg.configSource;
}

function renderVotes(lastChoice) {
  const cats = votes.cats;
  const dogs = votes.dogs;
  const total = cats + dogs;
  document.getElementById("cats-count").innerText = cats;
  document.getElementById("dogs-count").innerText = dogs;
  const catPct = total > 0 ? (cats / total) * 100 : 50;
  const dogPct = total > 0 ? (dogs / total) * 100 : 50;
  document.getElementById("bar-cat").style.width = catPct.toFixed(1) + "%";
  document.getElementById("bar-dog").style.width = dogPct.toFixed(1) + "%";
  document.getElementById("status-msg").innerText = lastChoice
    ? `Total Votes: ${total} (${catPct.toFixed(1)}% Cats / ${dogPct.toFixed(1)}% Dogs) — Last voted: ${lastChoice.toUpperCase()}`
    : `Total Votes: ${total}`;
}

function castVote(animal) {
  if (animal === "cat") {
    votes.cats += 1;
    document.getElementById("cat-fact").innerText = CAT_FACTS[votes.cats % CAT_FACTS.length];
  } else if (animal === "dog") {
    votes.dogs += 1;
    document.getElementById("dog-fact").innerText = DOG_FACTS[votes.dogs % DOG_FACTS.length];
  }
  localStorage.setItem("cats_vs_dogs_votes", JSON.stringify(votes));
  renderVotes(animal);
}

function resetVotes() {
  votes = { cats: 0, dogs: 0 };
  localStorage.setItem("cats_vs_dogs_votes", JSON.stringify(votes));
  renderVotes();
}

document.addEventListener("DOMContentLoaded", () => {
  applyConfig();
  renderVotes();
});
```

### `Dockerfile` & `nginx/default.conf`
```dockerfile
FROM nginx:1.27-alpine

ARG APP_VERSION=v1.0

COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY app/ /usr/share/nginx/html/

RUN sed -i "s/__APP_VERSION__/${APP_VERSION}/g" /usr/share/nginx/html/index.html \
    && chmod 644 /usr/share/nginx/html/*

EXPOSE 80 8080
```

## 1.a.1 & 1.a.3) Deployment YAML (`k8s/deployment.yaml`)
*(Includes 2 replicas and CPU/Memory requests & limits)*

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: cats-vs-dogs-deployment
  labels:
    app: cats-vs-dogs
spec:
  replicas: 2
  selector:
    matchLabels:
      app: cats-vs-dogs
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  template:
    metadata:
      labels:
        app: cats-vs-dogs
    spec:
      containers:
        - name: cats-vs-dogs
          image: namrathar18/cats-vs-dogs:v1
          imagePullPolicy: Always
          ports:
            - name: http
              containerPort: 80
          resources:
            requests:
              cpu: "50m"
              memory: "64Mi"
            limits:
              cpu: "150m"
              memory: "128Mi"
          readinessProbe:
            httpGet:
              path: /health
              port: 80
            initialDelaySeconds: 3
            periodSeconds: 5
          livenessProbe:
            httpGet:
              path: /health
              port: 80
            initialDelaySeconds: 5
            periodSeconds: 10
        - name: nginx-exporter
          image: nginx/nginx-prometheus-exporter:1.3.0
          args:
            - "--nginx.scrape-uri=http://localhost:8080/nginx_status"
          ports:
            - name: metrics
              containerPort: 9113
          resources:
            requests:
              cpu: "25m"
              memory: "32Mi"
            limits:
              cpu: "100m"
              memory: "64Mi"
```

## 1.a.2) Service YAML (`k8s/service.yaml`)

```yaml
apiVersion: v1
kind: Service
metadata:
  name: cats-vs-dogs-service
  labels:
    app: cats-vs-dogs
spec:
  type: NodePort
  selector:
    app: cats-vs-dogs
  ports:
    - name: http
      protocol: TCP
      port: 80
      targetPort: 80
      nodePort: 30080
    - name: metrics
      protocol: TCP
      port: 9113
      targetPort: 9113
```

## 1.a.4, 1.a.5 & 1.a.6) Output & Accessibility Evidence

> **[INSERT SCREENSHOT 1.a-1: Output of `kubectl get deployments` and `kubectl get pods` (2 replicas)]**

> **[INSERT SCREENSHOT 1.a-2: Output of scaling from 2 to 4 replicas (`kubectl scale`, `kubectl get deployments`, `kubectl get pods`)]**

> **[INSERT SCREENSHOT 1.a-3: Output of rolling update (`kubectl set image`, `kubectl rollout status`, `kubectl rollout history`)]**

> **[INSERT SCREENSHOT 1.a-4: Browser screenshot demonstrating Cats vs Dogs web application accessibility on port 30080 after update to v2.0]**

---

# Question 1.b) Jobs, CronJobs, ConfigMaps, Secrets & Helm Chart

## 1.b.1) Kubernetes Job YAML (`k8s/job.yaml`)

```yaml
apiVersion: batch/v1
kind: Job
metadata:
  name: cats-vs-dogs-seed-job
  labels:
    app: cats-vs-dogs
spec:
  backoffLimit: 2
  template:
    metadata:
      labels:
        app: cats-vs-dogs
        task: seed
    spec:
      restartPolicy: Never
      containers:
        - name: seed-task
          image: busybox:1.36
          command:
            - sh
            - -c
            - |
              echo "Starting Cats vs Dogs one-time initialization task..."
              echo "Verifying application categories: Cats, Dogs"
              echo "Warming up static assets metadata..."
              echo "One-time background job completed successfully."
          resources:
            requests:
              cpu: "25m"
              memory: "32Mi"
            limits:
              cpu: "100m"
              memory: "64Mi"
```

## 1.b.2) Kubernetes CronJob YAML (`k8s/cronjob.yaml`)

```yaml
apiVersion: batch/v1
kind: CronJob
metadata:
  name: cats-vs-dogs-cleanup-cronjob
  labels:
    app: cats-vs-dogs
spec:
  schedule: "*/2 * * * *"
  successfulJobsHistoryLimit: 3
  failedJobsHistoryLimit: 1
  jobTemplate:
    spec:
      template:
        metadata:
          labels:
            app: cats-vs-dogs
            task: cleanup
        spec:
          restartPolicy: OnFailure
          containers:
            - name: cleanup-task
              image: busybox:1.36
              command:
                - sh
                - -c
                - |
                  echo "[$(date -u)] Running Cats vs Dogs scheduled maintenance & cleanup..."
                  echo "Pruning expired logs and temporary cache files..."
                  echo "Scheduled cleanup completed."
              resources:
                requests:
                  cpu: "25m"
                  memory: "32Mi"
                limits:
                  cpu: "100m"
                  memory: "64Mi"
```

## 1.b.3) ConfigMap YAML (`k8s/configmap.yaml`)

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: cats-vs-dogs-config
  labels:
    app: cats-vs-dogs
data:
  APP_TITLE: "Cats vs Dogs Web Application"
  ENVIRONMENT: "production-k8s"
  WELCOME_MESSAGE: "Configured externally via Kubernetes ConfigMap!"
  LOG_LEVEL: "INFO"
  config.js: |
    window.APP_CONFIG = {
      appTitle: "Cats vs Dogs Web Application",
      environment: "production-k8s",
      welcomeMessage: "Configured externally via Kubernetes ConfigMap!",
      configSource: "Kubernetes ConfigMap"
    };
```

## 1.b.4) Secret YAML (`k8s/secret.yaml`) — Credentials Redacted

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: cats-vs-dogs-secret
  labels:
    app: cats-vs-dogs
type: Opaque
data:
  DB_USERNAME: <REDACTED_BASE64_USERNAME>
  DB_PASSWORD: <REDACTED_BASE64_PASSWORD>
```

## 1.b.5) Helm Chart Directory (`helm/cats-vs-dogs/`)
- `helm/cats-vs-dogs/Chart.yaml`
- `helm/cats-vs-dogs/values.yaml`
- `helm/cats-vs-dogs/templates/_helpers.tpl`
- `helm/cats-vs-dogs/templates/configmap.yaml`
- `helm/cats-vs-dogs/templates/secret.yaml`
- `helm/cats-vs-dogs/templates/deployment.yaml`
- `helm/cats-vs-dogs/templates/service.yaml`

*(Full chart files are in the GitHub repository: https://github.com/namrathar-18/ete-cats_vs_dogs/tree/main/helm/cats-vs-dogs)*

## 1.b) Outputs & Evidence

> **[INSERT SCREENSHOT 1.b-1: Output of `kubectl get jobs` and `kubectl logs job/cats-vs-dogs-seed-job`]**

> **[INSERT SCREENSHOT 1.b-2: Output of `kubectl get cronjobs` and `kubectl get jobs`]**

> **[INSERT SCREENSHOT 1.b-3: Output of `helm list` and `helm history cats-vs-dogs-release` showing Revision 1 and upgraded Revision 2]**

---

# Question 2.a) Automated CI/CD Pipeline (GitHub Actions)

- **GitHub Repository:** https://github.com/namrathar-18/ete-cats_vs_dogs.git

## Pipeline YAML File (`.github/workflows/ci-cd.yml`)

```yaml
name: Cats vs Dogs CI/CD Pipeline

on:
  push:
    branches:
      - main
  workflow_dispatch:

env:
  DOCKER_IMAGE: namrathar18/cats-vs-dogs

jobs:
  build-and-test:
    name: Build & Test Application
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Validate HTML, CSS, and JavaScript syntax
        run: |
          test -f app/index.html
          test -f app/style.css
          test -f app/script.js
          test -f app/config.js
          node --check app/script.js
          node --check app/config.js
          grep -q "Team Cats" app/index.html
          grep -q "Team Dogs" app/index.html

      - name: Build Docker image
        run: |
          docker build --build-arg APP_VERSION=v${{ github.run_number }} -t ${{ env.DOCKER_IMAGE }}:v${{ github.run_number }} .

      - name: Run automated container smoke tests
        run: |
          docker run -d --name test-cats-vs-dogs -p 8080:80 ${{ env.DOCKER_IMAGE }}:v${{ github.run_number }}
          sleep 3
          curl -sf http://localhost:8080/ | grep -q "Team Cats"
          curl -sf http://localhost:8080/health | grep -q "healthy"
          docker rm -f test-cats-vs-dogs

  publish-image:
    name: Publish Image to Docker Hub
    needs: build-and-test
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3

      - name: Log in to Docker Hub
        uses: docker/login-action@v3
        with:
          username: ${{ secrets.DOCKERHUB_USERNAME }}
          password: ${{ secrets.DOCKERHUB_TOKEN }}

      - name: Build and push versioned Docker image
        uses: docker/build-push-action@v6
        with:
          context: .
          push: true
          build-args: |
            APP_VERSION=v${{ github.run_number }}
          tags: |
            ${{ env.DOCKER_IMAGE }}:v${{ github.run_number }}
            ${{ env.DOCKER_IMAGE }}:latest

  deploy-to-kubernetes:
    name: Deploy to Kubernetes
    needs: publish-image
    runs-on: self-hosted
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Apply Kubernetes ConfigMap, Secret, Service, and Deployment
        run: |
          kubectl apply -f k8s/configmap.yaml
          kubectl apply -f k8s/secret.yaml
          kubectl apply -f k8s/service.yaml
          kubectl apply -f k8s/deployment-configured.yaml

      - name: Update Deployment to newly built image tag
        run: |
          kubectl set image deployment/cats-vs-dogs-deployment cats-vs-dogs=${{ env.DOCKER_IMAGE }}:v${{ github.run_number }}

      - name: Wait for Kubernetes rollout to complete
        run: |
          kubectl rollout status deployment/cats-vs-dogs-deployment --timeout=120s

      - name: Verify Deployment and Pods
        run: |
          kubectl get deployments
          kubectl get pods -l app=cats-vs-dogs -o wide
          kubectl get svc cats-vs-dogs-service
```

## 2.a) Pipeline & Deployment Evidence

> **[INSERT SCREENSHOT 2.a-1: GitHub Actions pipeline execution showing green checkmarks across Build & Test, Publish Image, and Deploy to Kubernetes]**

> **[INSERT SCREENSHOT 2.a-2: Docker Hub repository showing pushed image `namrathar18/cats-vs-dogs` and version tag]**

> **[INSERT SCREENSHOT 2.a-3: Kubernetes deployment update evidence (`kubectl get deployments`, `kubectl get pods`, `kubectl describe deployment`)]**

> **[INSERT SCREENSHOT 2.a-4: Application accessibility in browser after CI/CD deployment]**

---

# Question 2.b) Monitoring & Alerting (Prometheus, Alertmanager & Grafana)

## 2.b.1) Prometheus Configuration File (`monitoring/prometheus.yml`)

```yaml
global:
  scrape_interval: 10s
  evaluation_interval: 10s

rule_files:
  - /etc/prometheus/alert-rules.yml

alerting:
  alertmanagers:
    - static_configs:
        - targets:
            - alertmanager-service.monitoring.svc.cluster.local:9093

scrape_configs:
  - job_name: "prometheus"
    static_configs:
      - targets: ["localhost:9090"]

  - job_name: "cats-vs-dogs-nginx"
    metrics_path: /metrics
    static_configs:
      - targets:
          - cats-vs-dogs-service.default.svc.cluster.local:9113

  - job_name: "kube-state-metrics"
    static_configs:
      - targets:
          - kube-state-metrics.monitoring.svc.cluster.local:8080

  - job_name: "kubernetes-cadvisor"
    scheme: https
    tls_config:
      ca_file: /var/run/secrets/kubernetes.io/serviceaccount/ca.crt
      insecure_skip_verify: true
    bearer_token_file: /var/run/secrets/kubernetes.io/serviceaccount/token
    kubernetes_sd_configs:
      - role: node
    relabel_configs:
      - action: labelmap
        regex: __meta_kubernetes_node_label_(.+)
      - target_label: __address__
        replacement: kubernetes.default.svc:443
      - source_labels: [__meta_kubernetes_node_name]
        regex: (.+)
        target_label: __metrics_path__
        replacement: /api/v1/nodes/${1}/proxy/metrics/cadvisor
```

## 2.b.2) Alert Rules (`monitoring/alert-rules.yml`) & Alertmanager Configuration (`monitoring/alertmanager.yml`)

### `monitoring/alert-rules.yml`
```yaml
groups:
  - name: cats-vs-dogs-alerts
    rules:
      - alert: CatsVsDogsAppDown
        expr: up{job="cats-vs-dogs-nginx"} == 0 or nginx_up == 0
        for: 20s
        labels:
          severity: critical
        annotations:
          summary: "Cats vs Dogs application is unavailable"
          description: "The Cats vs Dogs Nginx service has been unreachable for more than 20 seconds."

      - alert: CatsVsDogsPodUnavailable
        expr: kube_deployment_status_replicas_available{deployment="cats-vs-dogs-deployment"} < 1
        for: 20s
        labels:
          severity: critical
        annotations:
          summary: "No available pods for Cats vs Dogs deployment"
          description: "Deployment cats-vs-dogs-deployment currently has 0 available replicas."

      - alert: CatsVsDogsHighRequestRate
        expr: sum(rate(nginx_http_requests_total[1m])) > 3
        for: 20s
        labels:
          severity: warning
        annotations:
          summary: "High HTTP request rate on Cats vs Dogs application"
          description: "Nginx HTTP request rate exceeded 3 requests/sec over the last 1 minute."

      - alert: CatsVsDogsHighCPU
        expr: sum(rate(container_cpu_usage_seconds_total{namespace="default",pod=~"cats-vs-dogs.*",container!=""}[1m])) > 0.05
        for: 20s
        labels:
          severity: warning
        annotations:
          summary: "High CPU usage detected in Cats vs Dogs pods"
          description: "Container CPU usage exceeded 0.05 cores over the last 1 minute."
```

### `monitoring/alertmanager.yml`
```yaml
global:
  resolve_timeout: 1m

route:
  group_by: ["alertname", "severity"]
  group_wait: 5s
  group_interval: 10s
  repeat_interval: 1m
  receiver: "ops-webhook"

receivers:
  - name: "ops-webhook"
    webhook_configs:
      - url: "http://webhook-receiver.monitoring.svc.cluster.local:5001/alert"
        send_resolved: true
```

## 2.b.3 & 2.b.4) Monitoring & Alerting Evidence

> **[INSERT SCREENSHOT 2.b-1: Grafana Dashboard showing Pod Availability, Application Request Rate, Container CPU Usage, Container Memory Consumption, and Active Connections]**

> **[INSERT SCREENSHOT 2.b-2: Alertmanager webhook notification logs (`kubectl logs -n monitoring -l app=webhook-receiver`)]**

> **[INSERT SCREENSHOT 2.b-3: Prometheus Alerts page showing `CatsVsDogsAppDown` / `CatsVsDogsPodUnavailable` in FIRING state]**

> **[INSERT SCREENSHOT 2.b-4: Alertmanager UI showing active alert notification]**

> **[INSERT SCREENSHOT 2.b-5: Grafana Dashboard during simulated failure showing Pod Availability drop to 0]**

## Brief Explanation of Observed Application Behaviour

1. **Normal Operation:** Under normal load, the Cats vs Dogs Deployment runs 2 ready Pods (`kube_deployment_status_replicas_available = 2`), with Nginx serving the HTML/CSS/JS application and the `nginx-prometheus-exporter` sidecar exposing request metrics on port `9113`. Prometheus scrapes application, cAdvisor container, and `kube-state-metrics` endpoints every 10 seconds.
2. **Traffic Burst:** Sending a rapid burst of HTTP requests increases `nginx_http_requests_total` and container CPU usage on the Grafana dashboard. When the sustained rate exceeds `3 req/s` for 20 seconds, Prometheus transitions `CatsVsDogsHighRequestRate` to `FIRING`.
3. **Simulated Outage & Recovery:** Scaling the deployment to `0` replicas simulates total application unavailability. Within 20–30 seconds, Grafana's **Pod Availability** drops to `0` (red threshold), Prometheus fires `CatsVsDogsAppDown` and `CatsVsDogsPodUnavailable`, and Alertmanager routes the alert payload to the `ops-webhook` receiver. Scaling back to `2` replicas restores service availability and automatically resolves the alerts (`send_resolved: true`).
