# Cats vs Dogs Web Application — DevOps ETE (Questions 1 & 2)

- **GitHub Repository:** https://github.com/namrathar-18/ete-cats_vs_dogs.git
- **Docker Hub Repository:** `namrathar18/cats-vs-dogs`

## Project Structure

- `app/` — Pure HTML, CSS, and JavaScript Cats vs Dogs web application (`index.html`, `style.css`, `script.js`, `config.js`)
- `nginx/` — Nginx configuration (`default.conf`) serving static files, `/health`, and `/nginx_status`
- `k8s/` — Kubernetes manifests for **Question 1.a** and **Question 1.b**
- `helm/cats-vs-dogs/` — Helm chart for **Question 1.b**
- `.github/workflows/ci-cd.yml` — GitHub Actions CI/CD pipeline for **Question 2.a**
- `Jenkinsfile` — Jenkins declarative CI/CD pipeline with build, smoke test, Docker Hub publish, and optional Kubernetes deployment
- `monitoring/` — Prometheus, Alertmanager (with webhook logger), `kube-state-metrics`, and pre-provisioned Grafana dashboard for **Question 2.b**
- `KILLERCODA_COMMANDS.md` — Complete beginner step-by-step instructions for Killercoda
- `SUBMISSION_DOCUMENT_Q1_Q2.md` — Consolidated submission template containing all question numbers, code, GitHub link, and screenshot placeholders

## Jenkins Setup

1. Create a Jenkins multibranch or pipeline job that uses this repository and the included `Jenkinsfile`.
2. Add Docker Hub credentials as Jenkins Secret text credentials with ID `docker-hub-credentials` (username + password/PAT).
3. Add a Kubernetes kubeconfig secret file with ID `kubeconfig`.
4. Keep Docker and `kubectl` available to the Jenkins agent.
5. Enable `DEPLOY_TO_KUBERNETES` only when the Jenkins agent has access to the target cluster.
