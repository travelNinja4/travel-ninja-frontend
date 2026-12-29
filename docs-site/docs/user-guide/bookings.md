---
sidebar_position: 4
title: Bookings
---

# Bookings

Bookings shows, tour by tour, how many seats are filled and who has booked. Working tour by tour matches how an agency runs a departure: before each trip, the team checks that departure's guest list and payments.

**Who uses it:** operations staff handling guests and payments · **Where to find it:** **Bookings** in the side menu, or **View bookings** on a published tour's details screen

![The Bookings screen: a search box above a grid of tour cards, each with its cover photo, departure date, total seats, seats booked, a seats-filled bar and View bookings](/img/screens/bookings/default.png)

## What you can do here

- See how full each published tour is at a glance
- Find a tour by its name or destination
- Open one tour's bookings to see who has booked and whether they've paid
- Find a booking by its reference or a traveler's name

## The tour cards

The **Bookings** screen lists the agency's **published** tours. Each card sums up one tour:

| On the card           | What it means                                                                                              |
| --------------------- | ---------------------------------------------------------------------------------------------------------- |
| Cover photo           | The tour's cover image, or a plain coloured band if it has none                                            |
| Date badge            | The day and month the tour leaves                                                                          |
| Title and destination | Which tour it is, with a countdown such as **in 12 days**, **tomorrow**, **departs today** or **departed** |
| **Total seats**       | How many seats the tour has                                                                                |
| **Seats booked**      | How many of those seats are booked. One booking for four people counts as four seats.                      |
| Seats-filled bar      | A bar showing how full the tour is. It turns amber when every seat is booked.                              |
| **View bookings**     | Opens the tour's bookings                                                                                  |

The footer has page buttons when the agency has more tours than fit on one page.

## How to find a tour

1. Click **Bookings** in the side menu.
2. Type part of the tour's name or destination into **Search by tour or destination...**. The cards update once you stop typing.
3. To see every published tour again, clear the search box.

![The Bookings screen when nothing matches the search: No tours match your search](/img/screens/bookings/no-matches.png)

## How to see a tour's bookings

1. On the **Bookings** screen, find the tour and click **View bookings** on its card.
2. The tour's name, destination and departure date appear at the top, with its bookings in a table below:

   | Column        | What it means                                                   |
   | ------------- | --------------------------------------------------------------- |
   | **Reference** | The booking's reference                                         |
   | **Customer**  | The lead traveler on the booking                                |
   | **Travelers** | How many people the booking is for, including the lead traveler |
   | **Payment**   | **Paid**, or **Refunded** when the money has been given back    |

3. To go back to all tours, click **Bookings** in the breadcrumb at the top of the screen.

![One tour's bookings: the tour's name, destination and departure date above a search box and a table with reference, customer, travelers and payment](/img/screens/bookings/tour-bookings.png)

On a phone, the reference is shown under the customer's name instead of in its own column.

## How to find a booking

On a tour's bookings, type a booking reference or a traveler's name into **Search reference or guest...**. The list updates once you stop typing. You can search for any traveler on the booking, not only the lead traveler shown in the table.

## Business rules

- Only published tours are listed. Once a tour's trip starts it becomes **Ongoing**, then **Completed**, and it leaves this screen. To see its bookings, open the tour from [Tours](./tours.md) and click **View bookings**.
- A tour's bookings show the most recent booking first.
- Only paid bookings and cancelled ones are listed. A guest who started booking but never paid doesn't appear.
- A new search takes you back to the first page, so you always see the best matches first.
- The page address keeps your search and page, so you can bookmark or share the list.

## Messages you might see

| Message                                                               | What it means                             | What to do                                    |
| --------------------------------------------------------------------- | ----------------------------------------- | --------------------------------------------- |
| **No published tours**                                                | The agency has no published tours to list | Publish a tour from [Tours](./tours.md)       |
| **No tours match your search**                                        | No published tour has that name or place  | Try a different tour name or destination      |
| **No bookings yet**                                                   | Nobody has booked this tour               | Nothing to do                                 |
| **No bookings match your search**                                     | No booking has that reference or traveler | Try a different reference or guest name       |
| **No tours on this page** / **No bookings on this page**              | The page number is past the last page     | Go back to an earlier page                    |
| **We couldn't load your tours** / **We couldn't load these bookings** | The list couldn't be loaded               | Check your connection and click **Try again** |

## Known limitations

- The table doesn't say whether a booking was cancelled. **Refunded** in the **Payment** column is the only hint.
- The **to confirm** pill in the picture of the tour cards isn't in use yet, so it doesn't appear on your own tours.

## Related modules

- [Tours](./tours.md): bookings are made on published tours, and a tour's details screen links here with **View bookings**.
- [Customers](./customers.md): the guests behind the bookings.

## Things to check when testing

- [ ] Only published tours are listed; drafts, ongoing and completed tours aren't.
- [ ] Each tour card shows its cover photo, departure date, countdown, total seats, seats booked and seats-filled bar. A tour without a cover shows a coloured band.
- [ ] Search finds a tour by part of its name and by its destination; clearing it brings every published tour back.
- [ ] **View bookings** opens that tour's bookings, with the right tour name, destination and departure date at the top.
- [ ] The table shows only **Reference**, **Customer**, **Travelers** and **Payment**.
- [ ] Search finds a booking by reference, by lead traveler and by another traveler on the booking.
- [ ] A new search returns to page 1, and the page address keeps the search after a reload.
- [ ] **Bookings** in the breadcrumb goes back to the tour cards, on a computer and on a phone.
- [ ] On a phone, the cards stack in one column and the payment stays visible in the table without scrolling sideways.
- [ ] A tour with no bookings shows **No bookings yet**; a search with no results shows **No bookings match your search**.
- [ ] Opening the bookings of a tour that doesn't exist (or belongs to another agency) shows the not-found page.
