// File path inside shared library repo: vars/standardMicroservicePipeline.groovy
// Usage in service repo Jenkinsfile:
//   @Library('platform-shared-lib@v2.4.0') _
//   standardMicroservicePipeline(appName: 'claims-api', runtime: 'java21', envOverlay: 'dev')

def call(Map config = [:]) {
    def appName    = config.appName ?: error('appName is required')
    def runtime    = config.runtime ?: 'java21'
    def envOverlay = config.envOverlay ?: 'dev'
    def acrServer  = config.acrServer ?: '<ACR_NAME>.azurecr.io'

    pipeline {
        agent { label "builder-${runtime}" }
        options {
            timestamps()
            timeout(time: 30, unit: 'MINUTES')
        }
        stages {
            stage('Build & Test') {
                steps {
                    script {
                        switch (runtime) {
                            case 'java21':
                                sh 'mvn -B clean verify'
                                break
                            case 'node22':
                                sh 'npm ci && npm test && npm run build'
                                break
                            case 'python312':
                                sh 'python3 -m pip install -r requirements.txt && pytest'
                                break
                            default:
                                error("Unsupported runtime: ${runtime}")
                        }
                    }
                }
            }
            stage('Container Scan') {
                steps {
                    sh """
                        docker build -t ${acrServer}/${appName}:${env.BUILD_NUMBER} .
                        trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 ${acrServer}/${appName}:${env.BUILD_NUMBER}
                    """
                }
            }
            stage('Promote Metadata') {
                steps {
                    echo "Promoting ${appName}:${env.BUILD_NUMBER} to overlay '${envOverlay}' via GitOps PR/commit."
                }
            }
        }
    }
}
