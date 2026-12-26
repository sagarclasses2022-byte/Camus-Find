# CampusFind

CampusFind is an offline B.Tech CSE mini project for reporting and finding misplaced campus items.

## Setup

1. Extract the complete ZIP. Keep the folders together.
2. Open the campusfind folder and double-click index.html. Use a recent version of Google Chrome for the demo, in a normal window with local storage enabled.
3. Start with 10 sample reports. Two are recovered and three belong to the demo user. No installation, network connection, server or build step is required.

## Features

- Home shows live totals, category links, search and the six latest reports.
- Browse combines case-insensitive title and description search, category, report type and chronological sorting. Reset clears all controls.
- Report Lost and Report Found open one form with field validation, image preview and removal.
- View Details opens a keyboard-accessible dialog with both dates, status, description and contact options. The demo allows anyone to confirm recovery of an active item.
- My Reports lists only the demo user's items. Edit keeps the original image unless it is replaced or removed. Delete and recovery require confirmation.
- The layout adapts to phones, tablets and desktops. Use Tab to navigate, arrow keys for the report type and Escape to close a dialog or mobile menu.

## File structure

| Path | Responsibility |
| --- | --- |
| index.html | Home dashboard |
| browse.html | Search, filter controls and results |
| report.html | Create and edit form |
| my-reports.html | Current user's reports |
| css/style.css | Visual design, layout and reusable controls |
| css/responsive.css | Breakpoints and reduced motion |
| js/storage.js | Categories, sample records, local dates and storage operations |
| js/validation.js | Field and photo rules |
| js/filters.js | Pure search, filter and sort logic |
| js/reports.js | Cards, details, email actions, form and photo processing |
| js/app.js | Navigation, icons, dialogs, notifications and page startup |
| assets/images/ | Local SVG illustrations for the home banner, sample items and missing photos |

## How it works for a viva

The four HTML pages load five classic scripts in the order shown above. They share one namespace, window.CampusFind. The page controller reads the body’s data-page attribute to decide what to display. URLSearchParams carries a search term, category, report type or edit ID between pages.

A report is a JavaScript object. The status field says Lost or Found. The separate itemStatus field says Active or Recovered. Keeping both fields means a returned wallet can still be identified as originally lost. The date field records the incident in local calendar time. The createdAt timestamp records when the report was submitted and determines the sort order.

The storage module reads an array from campusfind_items_v1 using JSON.parse. Only a missing key triggers sample creation. An empty array stays empty. Create, edit, delete and recovery read the current collection, change it and write it with JSON.stringify. An edit preserves identity, ownership and creation time. A failed write produces an error instead of a success message.

The form trims text, checks local dates and focuses the first invalid field. FileReader reads an optional JPG, PNG or WebP up to 5 MB. Canvas scales it proportionally to at most 800 pixels on the longest side and encodes it as JPEG at 0.7 quality. Only the compressed image is stored.

Browse filters a new array and sorts it by creation time. Home counts recovered records and subtracts them from the total to calculate active reports. Cards use createElement and textContent so typed markup appears as text. The browser handles keyboard focus inside native dialog elements.

## Suggested demonstration

1. Search for “headphones” and narrow the results to Electronics and Lost. Reset the filters.
2. Add a Found report with a small image. View it in My Reports, edit its location and refresh.
3. Open the report on Home, copy the email and mark the item as recovered. Watch the active and recovered counts change.
4. Try submitting a blank report, then demonstrate cancelling a deletion.

## Limitations

- Data lives only in this browser profile. There is no backend, synchronization, authentication or real access control. The fixed owner is demo-user. Use fictional contact details for classroom demonstrations.
- LocalStorage typically allows about 5 MB. The exact quota varies and encoded images take extra space. Remove an image or delete an unneeded report if storage fills up. Clearing browser data can erase all reports.
- Storage behavior for file:// URLs varies by browser. Some browsers isolate files or block persistence. Use Chrome and check that reports appear across pages on the presentation computer before the viva.
- Contact Reporter needs a configured email application or mail handler. It opens a draft. CampusFind does not send email. If automatic clipboard access is blocked, select and copy the visible address manually. The example.com addresses are fictional.
