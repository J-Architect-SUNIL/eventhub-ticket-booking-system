# EventHub — Event management

The admin dashboard provides event management controls; the member dashboard provides browsing and filtering.

## Admin dashboard

Event table with search filters and edit, add seats and delete controls.

![Admin dashboard](screenshots/admin-dashboard.png)

## Create event

Add an event dialog with event details and seat count fields.

![Create event](screenshots/create-event.png)

## Update event

Edit event dialog populated with existing event details.

![Update event](screenshots/update-event.png)

## Member dashboard

Event cards with prices, availability and booking controls.

![Member dashboard](screenshots/user-dashboard.png)

## Search

Name filter contains summ and displays Summer Music Festival.

![Search](screenshots/search-events.png)

## Deletion-related dashboard

Dashboard shows two events. Despite the filename, no confirmation dialog is visible.

![Deletion-related dashboard](screenshots/delete-event-confirmation.png)

## Event list

Dashboard shows two events and an open add-seats input. This image alone does not establish deletion success.

![Event list](screenshots/delete-event.png)

## Add seats

Combined dashboard captures show the add-seats control and updated availability.

![Add seats](screenshots/add-seats.png)

## Deletion implementation note

The developer reports that event deletion removes associated booking rows and the event in one transaction. The DELETE response is captured in [API documentation](API_DOCUMENTATION.md); the warning dialog and dependent-row removal are not independently demonstrated by these screenshots.
