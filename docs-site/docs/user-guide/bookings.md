---
sidebar_position: 4
title: Bookings
---

# Bookings

Bookings shows, tour by tour, who has booked, how many seats are filled, how much has been collected and which requests are still waiting to be confirmed. Working tour by tour matches how an agency runs a departure: before each trip, the team checks that departure's guest list and payments.

**Who uses it:** operations staff handling guests and payments · **Where to find it:** **Bookings** in the side menu, or **View bookings** on a published tour's details screen

![The Bookings screen: a grid of tour cards, each with its departure date, bookings, seats, amount collected, a seats-filled bar and View bookings](/img/screens/bookings/default.png)

## What you can do here

- See every tour's booking position at a glance: bookings, seats filled and money collected
- Spot tours with requests waiting to be confirmed
- Open one tour's bookings and find a booking by reference, guest name or status

## The tour cards

Each card on the **Bookings** screen sums up one tour:

| On the card           | What it means                                                                                              |
| --------------------- | ---------------------------------------------------------------------------------------------------------- |
| Departure date band   | When the tour leaves. A pill such as **2 to confirm** shows when booking requests are waiting.             |
| Title and destination | Which tour it is, with a countdown such as **in 12 days**, **tomorrow**, **departs today** or **departed** |
| **Bookings**          | How many bookings the tour has                                                                             |
| **Seats**             | Seats booked out of the seats available                                                                    |
| **Collected**         | The money received so far, in rupees                                                                       |
| Seats-filled bar      | A bar showing how full the tour is                                                                         |
| **View bookings**     | Opens the tour's bookings                                                                                  |

Use the **All tours** drop-down to show a single tour. The footer has page buttons when the agency has more tours than fit on one page.

## How to see a tour's bookings

1. Click **Bookings** in the side menu.
2. Find the tour and click **View bookings** on its card.
3. The tour's bookings open in a table:

   | Column        | What it means                                              |
   | ------------- | ---------------------------------------------------------- |
   | **Reference** | The booking's reference                                    |
   | **Customer**  | The guest who booked                                       |
   | **Tour**      | The tour booked                                            |
   | **Departure** | The departure date                                         |
   | **Travelers** | How many people the booking is for                         |
   | **Amount**    | The booking's value, in rupees                             |
   | **Status**    | **Pending**, **Confirmed**, **Cancelled** or **Completed** |

![One tour's bookings: a table with reference, customer, departure, travelers, amount and status](/img/screens/bookings/tour-bookings.png)

## How to find a booking

1. On a tour's bookings, type a booking reference or a guest's name into **Search reference or guest...**. The list updates once you stop typing.
2. Narrow it down with the **All statuses** drop-down.

Search and the status filter work together, and changing either takes you back to the first page. The page address keeps your search, status and page, so you can bookmark or share the list, and the browser's **Back** button returns to your previous filters.

## A booking's statuses

| Status        | What it means                                  |
| ------------- | ---------------------------------------------- |
| **Pending**   | A request waiting for the agency to confirm it |
| **Confirmed** | The seat is booked                             |
| **Cancelled** | The booking was cancelled                      |
| **Completed** | The trip has taken place                       |

## Messages you might see

| Message                                                               | What it means                         | What to do                                    |
| --------------------------------------------------------------------- | ------------------------------------- | --------------------------------------------- |
| **No bookings yet**                                                   | Nobody has booked this tour           | Nothing to do                                 |
| **No bookings match your filters**                                    | Nothing matches the search or status  | Try a different reference, name or status     |
| **No bookings on this page**                                          | The page number is past the last page | Go back a page                                |
| **We couldn't load your tours** / **We couldn't load these bookings** | The list couldn't be loaded           | Check your connection and click **Try again** |

## Known limitations

- The **⋯** button at the end of each booking row doesn't open anything yet. Confirming requests and opening guest details will be added there.

## Related modules

- [Tours](./tours.md): bookings are made on published tours, and a published tour's details screen links here with **View bookings**.
- [Customers](./customers.md): the guests behind the bookings.

## Things to check when testing

- [ ] Each tour card shows its departure date, countdown, bookings, seats, amount collected and seats-filled bar.
- [ ] A tour with waiting requests shows the **to confirm** pill with the right number.
- [ ] **All tours** narrows the grid to one tour; page buttons appear when there are more tours.
- [ ] **View bookings** opens that tour's bookings table.
- [ ] Search finds a booking by reference and by guest name; the status filter combines with it.
- [ ] Changing the search or status returns to page 1; the page address keeps them, and **Back** restores the previous ones.
- [ ] A tour with no bookings shows **No bookings yet**; a search with no results shows **No bookings match your filters**.
- [ ] Opening the bookings of a tour that doesn't exist (or belongs to another agency) shows the not-found page.
