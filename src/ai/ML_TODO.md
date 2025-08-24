# Machine Learning & BigQuery Setup Guide

This document outlines the necessary backend steps to enable the full data pipeline for the "User Interest Inference" feature. The application code is already in place to capture user activity and run the inference flow, but it requires this backend infrastructure to function automatically.

## Architecture Overview

The pipeline works in three stages:
1.  **Capture**: The app records user actions (like `VIEW_PRODUCT`) into a `user_activity` collection in Firestore.
2.  **Export & Analyze (ETL)**: The data from Firestore is periodically exported to BigQuery, where it can be aggregated and analyzed efficiently.
3.  **Infer & Update**: A scheduled job runs the `inferUserInterestsFlow` Genkit flow, which reads the analyzed data, infers user interests, and updates user profiles in Firestore.

---

## Step 1: Set up Firestore to BigQuery Export

To get your live application data from Firestore into BigQuery for analysis, you will use the official **Firebase Extension: Export Collections to BigQuery**.

1.  **Go to the Firebase Console**: Navigate to your project in the [Firebase Console](https://console.firebase.google.com/).
2.  **Install the Extension**: Go to the "Extensions" section (look for the puzzle piece icon in the left-hand menu) and search for "Export Collections to BigQuery". Click to install it.
3.  **Configure the Extension**: During the installation process, you will be asked to configure the extension. Use the following settings:
    *   **Cloud Function location**: Choose a location close to your Firestore database (e.g., `us-central1`).
    *   **BigQuery dataset ID**: Give your dataset a name, for example, `povo_da_bahia_analytics`. The extension will create this for you if it doesn't exist.
    *   **Collections to export**: This is the most important step. Enter the following comma-separated list of collection names:
        ```
        user_activity,users,products
        ```
    *   **Backup Collection Name**: You can leave this as the default (`firestore-bigquery-changelog`).
    *   **Other settings**: The default values for the remaining settings are generally fine to start with.

4.  **Finish Installation**: Complete the installation. It may take a few minutes for the extension to be deployed and start working. Once active, it will begin backfilling existing data and then listen for any new changes in the specified collections.

---

## Step 2: Schedule the Genkit Flow

The `inferUserInterestsFlow` needs to be run periodically (e.g., once every 24 hours) to process the latest data and update user profiles. The best way to do this is with **Google Cloud Scheduler**.

1.  **Expose the Flow as an HTTP Endpoint**:
    *   While Genkit flows can be run from the command line, to trigger them via a scheduler, you need to expose them via an HTTP endpoint. You would typically do this in your Next.js app by creating a new API route (e.g., `src/app/api/cron/run-interest-inference/route.ts`).
    *   This API route should be protected (e.g., require a secret key or specific IAM permission) to prevent unauthorized execution.
    *   The route handler would simply import and call the `inferUserInterestsFlow()` function.

2.  **Create a Cloud Scheduler Job**:
    *   Go to the [Google Cloud Scheduler](https://console.cloud.google.com/cloudscheduler) in your GCP project.
    *   Click **"Create Job"**.
    *   **Define the schedule**:
        *   **Name**: `run-interest-inference`
        *   **Frequency**: `0 3 * * *` (This is a unix-cron format for "run at 3:00 AM every day").
        *   **Timezone**: Select your desired timezone (e.g., America/Sao_Paulo).
    *   **Configure the execution**:
        *   **Target type**: `HTTP`
        *   **URL**: Enter the full URL of the API route you created in the previous step (e.g., `https://<your-app-url>/api/cron/run-interest-inference`).
        *   **HTTP method**: `POST`
        *   **Auth header**: If you secured your endpoint, select the appropriate authentication method (e.g., `OIDC token` if using a service account, or add an `Authorization` header with a secret key).

3.  **Save the Job**: Create the job. It will now automatically trigger your Genkit flow every night, keeping your user interest data fresh.

---

## Step 3: Enable the Feature in Remote Config

Once the backend is fully configured, the final step is to enable the feature in the app.

1.  Go to the **Remote Config** section in the Firebase Console.
2.  Find the parameter `ml_interest_inference_enabled`.
3.  Change its value from `false` to `true` and publish the changes.

Your ML pipeline for user interest inference is now fully operational!
