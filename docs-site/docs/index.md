---
sidebar_position: 1
slug: /
title: Introduction
---

# Travel Ninja documentation

Travel Ninja is an online back office for Indian tour operators. An agency uses it to publish its tour departures, fill the seats on them, and keep track of the guests who book. It replaces the spreadsheets and chat threads that agencies usually juggle with one place for tours, bookings and customers.

## Who these docs are for

| Reader                                                                         | Start here                                                                                                                                           |
| ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Tour operators** who use Travel Ninja every day                              | [Getting started](./getting-started/create-account.md), then the [User guide](./user-guide/navigation.md)                                            |
| **PMO and business stakeholders** who need to know what the product does today | This page, then each module's opening section                                                                                                        |
| **The testing team**, who check each release                                   | Each page's _Things to check when testing_ list, the [Release notes](./release-notes.md) and [How to report a bug](./testing/how-to-report-a-bug.md) |

## The business journey

An agency signs up once with its business details, proves its email is real, and then works in Travel Ninja day to day.

```mermaid
flowchart LR
  A[Create an agency account] --> B[Verify business email]
  B --> C[Sign in]
  C --> D[Complete the agency profile]
  D --> E[Create tours as drafts]
  E --> F[Publish tours for guests]
  F --> G[Guests book seats]
  G --> H[Track bookings per tour]
  H --> I[See guests in Customers]
  F -. Next departure .-> J[Duplicate the tour]
  J --> E
```

Verification and the PAN collected at sign-up protect guests: they can trust that the agency they book with is real.

## The modules at a glance

| Module                                                 | What it's for                                                                      | Status                     |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------- | -------------------------- |
| [Getting started](./getting-started/create-account.md) | Create an agency account, sign in, and recover a forgotten password                | Available                  |
| [Finding your way around](./user-guide/navigation.md)  | The side menu, page header, messages, dark mode and signing out                    | Available                  |
| [Dashboard](./user-guide/dashboard.md)                 | The landing page after signing in                                                  | Welcome page only, for now |
| [Tours](./user-guide/tours.md)                         | Create, publish, update, duplicate, search and delete the agency's tour departures | Available                  |
| [Bookings](./user-guide/bookings.md)                   | See each tour's bookings, seats filled and money collected, and find a booking     | Available                  |
| [Customers](./user-guide/customers.md)                 | Look up the guests who have booked, with their spend and last trip                 | Available                  |
| [Agency profile](./user-guide/agency-profile.md)       | The agency's public identity, contact details and address                          | Available                  |
| [Settings](./user-guide/settings.md)                   | Change the password and see the devices signed in                                  | Available                  |

The side menu also lists **Calendar** and **Availability**. These are planned and don't have screens yet. See [Finding your way around](./user-guide/navigation.md#menu-items-that-are-coming-soon).

## Terms used in these docs

Words such as _tour_, _departure_, _draft_ and _occupancy_ have a specific meaning in Travel Ninja. The [Glossary](./glossary.md) defines them.
