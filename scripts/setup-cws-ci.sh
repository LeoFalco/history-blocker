#!/bin/sh
# Configura, uma vez, a CI para publicar na Chrome Web Store sem segredos:
# conta de serviço no Google Cloud + Workload Identity Federation para este repositório.
# Pré-requisitos: gcloud auth login e gh auth login.
set -eu
REPO=${REPO:-LeoFalco/history-blocker}
PROJECT=${PROJECT:-history-blocker-cws-$(openssl rand -hex 3)}
SA_NAME=cws-publisher
SA="$SA_NAME@$PROJECT.iam.gserviceaccount.com"

gcloud projects describe "$PROJECT" >/dev/null 2>&1 || gcloud projects create "$PROJECT" --name "History Blocker CI"
gcloud services enable chromewebstore.googleapis.com iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com --project "$PROJECT"

gcloud iam service-accounts describe "$SA" --project "$PROJECT" >/dev/null 2>&1 ||
  gcloud iam service-accounts create "$SA_NAME" --project "$PROJECT" --display-name "Chrome Web Store publisher"

# Em projeto recém-criado, ser Owner não bastou para criar o pool; este papel resolveu.
gcloud projects add-iam-policy-binding "$PROJECT" --member "user:$(gcloud config get-value account)" \
  --role roles/iam.workloadIdentityPoolAdmin --condition=None >/dev/null

gcloud iam workload-identity-pools describe github --project "$PROJECT" --location global >/dev/null 2>&1 ||
  gcloud iam workload-identity-pools create github --project "$PROJECT" --location global --display-name GitHub

# Só tags v* deste repositório conseguem a credencial.
gcloud iam workload-identity-pools providers describe history-blocker --project "$PROJECT" --location global --workload-identity-pool github >/dev/null 2>&1 ||
  gcloud iam workload-identity-pools providers create-oidc history-blocker --project "$PROJECT" --location global \
    --workload-identity-pool github --issuer-uri https://token.actions.githubusercontent.com \
    --attribute-mapping google.subject=assertion.sub,attribute.repository=assertion.repository \
    --attribute-condition "assertion.repository == '$REPO' && assertion.ref.startsWith('refs/tags/v')"

NUM=$(gcloud projects describe "$PROJECT" --format 'value(projectNumber)')
POOL="projects/$NUM/locations/global/workloadIdentityPools/github"

# A conta de serviço recém-criada pode demorar alguns segundos para ser vista pelo IAM.
for i in 1 2 3 4 5 6; do
  gcloud iam service-accounts add-iam-policy-binding "$SA" --project "$PROJECT" --role roles/iam.workloadIdentityUser \
    --member "principalSet://iam.googleapis.com/$POOL/attribute.repository/$REPO" >/dev/null && break
  [ "$i" = 6 ] && exit 1
  sleep 10
done

gh variable set GCP_WIF_PROVIDER --repo "$REPO" --body "$POOL/providers/history-blocker"
gh variable set CWS_SERVICE_ACCOUNT --repo "$REPO" --body "$SA"

echo
echo "Pronto. Falta um passo manual: no painel da Chrome Web Store, em Conta, adicione a conta de serviço:"
echo "  $SA"
