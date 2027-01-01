# Firestore data model

All timestamps are Firestore `serverTimestamp()`.

## users/{uid}

| Field | Type | Notes |
| --- | --- | --- |
| phone | string | E.164, e.g. `+923001234567` |
| name | string | |
| role | string | `rider` · `driver` · `admin` |
| gender | string | `female` · `male` |
| fcmToken | string | for push notifications |
| createdAt | timestamp | |

## drivers/{uid}

Same id as the user.

| Field | Type | Notes |
| --- | --- | --- |
| status | string | `pending` → `approved` → `verified`; or `rejected`, `suspended`, `banned` |
| rejectReason | string | set when rejected |
| gender | string | copied from `users` so Pink Cab matching needs one query |
| vehicle | map | `{ make, model, plate, color }` |
| seatsTotal | number | |
| seatsFree | number | |
| docs | map | Storage paths: `{ cnic, licence, registration, policeCertificate }` |
| home | geopoint | driver's usual start point |
| geohash | string | geohash of `home`, for distance queries |
| timing | map | `{ start: "07:30", end: "14:00" }` |
| days | array | `["mon","tue","wed","thu","fri"]` |
| faceEmbedding | array | numbers only, never the photo (Increment 3) |
| ratingAvg | number | |
| strikes | number | |
| submittedAt / reviewedAt | timestamp | |

## routeRequests/{id}

| Field | Type | Notes |
| --- | --- | --- |
| riderId | string | |
| pickup / dropoff | geopoint | |
| pickupGeohash | string | |
| time | string | `"07:30"` |
| days | array | |
| pinkCab | boolean | |
| status | string | `open` · `matched` · `cancelled` |
| createdAt | timestamp | |

## routes/{id}

Created when a rider accepts a driver: `riderId`, `driverId`, `requestId`, `pickup`, `dropoff`, `time`, `days`, `status` (`active` · `ended`), `createdAt`.

## trips/{id} (Increment 3)

`routeId`, `driverId`, `riderId`, `date`, `status`, `pickedUpAt`, `droppedAt`, and a subcollection `trail/{pointId}` with `{ lat, lng, at }` every 5–10 seconds.

## ratings, strikes, complaints (Increment 4)

- `ratings/{id}`: `tripId`, `from`, `to`, `stars`, `comment`.
- `strikes/{id}`: `userId`, `reason` (`no_show` · `late` · `late_cancel`), `tripId`, `createdAt`.
- `complaints/{id}`: `tripId`, `from`, `against`, `text`, `status` (`open` · `resolved`), `adminNote`.
