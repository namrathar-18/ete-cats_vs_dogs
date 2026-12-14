pipeline {
    agent any

    options {
        disableConcurrentBuilds()
        timestamps()
        timeout(time: 30, unit: 'MINUTES')
    }

    environment {
        DOCKER_IMAGE = 'namrathar18/cats-vs-dogs'
        IMAGE_TAG = "v${env.BUILD_NUMBER}"
    }

    parameters {
        booleanParam(
            name: 'DEPLOY_TO_KUBERNETES',
            defaultValue: false,
            description: 'Deploy to Kubernetes after the Docker image is published'
        )
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Validate') {
            steps {
                sh '''
                    test -f app/index.html
                    test -f app/style.css
                    test -f app/script.js
                    test -f app/config.js
                    node --check app/script.js
                    node --check app/config.js
                    grep -q "Team Cats" app/index.html
                    grep -q "Team Dogs" app/index.html
                '''
            }
        }

        stage('Build Docker Image') {
            steps {
                sh '''
                    docker build \
                        --build-arg APP_VERSION="${IMAGE_TAG}" \
                        -t "${DOCKER_IMAGE}:${IMAGE_TAG}" \
                        -t "${DOCKER_IMAGE}:latest" \
                        .
                '''
            }
        }

        stage('Test Container') {
            steps {
                sh '''
                    cleanup() {
                        docker rm -f cats-vs-dogs-test >/dev/null 2>&1 || true
                    }
                    trap cleanup EXIT

                    cleanup
                    docker run -d --name cats-vs-dogs-test -p 8081:80 \
                        "${DOCKER_IMAGE}:${IMAGE_TAG}"
                    for attempt in $(seq 1 15); do
                        if curl -sf http://127.0.0.1:8081/health | grep -q '"healthy"' &&
                           curl -sf http://127.0.0.1:8081/ | grep -q "Team Cats"; then
                            exit 0
                        fi
                        sleep 2
                    done
                    echo "Container smoke test failed"
                    docker logs cats-vs-dogs-test
                    exit 1
                '''
            }
        }

        stage('Publish Docker Image') {
            steps {
                withCredentials([usernamePassword(
                    credentialsId: 'docker-hub-credentials',
                    usernameVariable: 'DOCKERHUB_USERNAME',
                    passwordVariable: 'DOCKERHUB_PASSWORD'
                )]) {
                    sh '''
                        echo "${DOCKERHUB_PASSWORD}" | docker login \
                            -u "${DOCKERHUB_USERNAME}" --password-stdin
                        docker push "${DOCKER_IMAGE}:${IMAGE_TAG}"
                        docker push "${DOCKER_IMAGE}:latest"
                    '''
                }
            }
        }

        stage('Deploy to Kubernetes') {
            when {
                expression { params.DEPLOY_TO_KUBERNETES }
            }
            steps {
                withCredentials([file(
                    credentialsId: 'kubeconfig',
                    variable: 'KUBECONFIG'
                )]) {
                    sh '''
                        kubectl apply -f k8s/configmap.yaml
                        kubectl apply -f k8s/secret.yaml
                        kubectl apply -f k8s/service.yaml
                        kubectl apply -f k8s/deployment-configured.yaml
                        kubectl set image deployment/cats-vs-dogs-deployment \
                            cats-vs-dogs="${DOCKER_IMAGE}:${IMAGE_TAG}"
                        kubectl rollout status deployment/cats-vs-dogs-deployment \
                            --timeout=120s
                        kubectl get deployments
                        kubectl get pods -l app=cats-vs-dogs -o wide
                        kubectl get svc cats-vs-dogs-service
                    '''
                }
            }
        }
    }

    post {
        always {
            sh 'docker rm -f cats-vs-dogs-test >/dev/null 2>&1 || true'
        }
        success {
            echo "Built, tested, and published ${DOCKER_IMAGE}:${IMAGE_TAG}"
        }
        failure {
            echo "Jenkins pipeline failed; inspect the stage logs above."
        }
    }
}
