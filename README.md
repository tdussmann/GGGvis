# GeoGrid Visualization - Best Scoring Answers

_Ever wonder how much more points you could've scored IF you've picked another option? Then this might be for you_

Almost entirely vibe-coded single web-page to calculate the best achievable scores for each square *AFTER* one has played the game. 

Needs to be forwarding API-calls to the actual Game API due to CORS. Can be executed locally with an extension like _CORS Unblock_ or similar. 

Therefore meant to be deployed as a cloud function. Receives GameID parameter (which iteration of the game that is being played currently) as query-param `?id=123` 

### Deploy as GCP Function 

e.g. 

```
gcloud functions deploy serveGeoGridVisualizer --gen2 --runtime nodejs20 --region europe-west3 --source . --entry-point serveGeoGridVisualizer --trigger-http  --allow-unauthenticated
```