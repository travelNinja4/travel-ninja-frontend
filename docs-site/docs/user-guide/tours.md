---
sidebar_position: 3
title: Tours
---

# Tours

A tour is a trip the agency sells: one departure with its dates, price, seats, guide, itinerary and photos. The Tours module is where the agency builds tours, keeps them as drafts until they're ready, publishes them for guests, keeps live tours up to date, and reuses a good tour as the starting point for the next departure.

**Who uses it:** agency owners and operations staff who plan trips · **Where to find it:** **Tours** in the side menu

![The Tours screen: a grid of tour cards with search, status and category filters, and a New tour button](/img/screens/tours/default.png)

## What you can do here

- See all the agency's tours at a glance, with seats sold and occupancy
- Find a tour by name or destination, status or category
- Open a tour's details, laid out the way a guest would read it
- Create a new tour and save it as a draft or publish it straight away
- Edit a draft, and publish it when it's ready
- Update a live tour without changing what guests have already booked
- Duplicate a tour to start the next departure from it
- Delete a draft

## A tour's life

```mermaid
stateDiagram-v2
  [*] --> Draft: Save draft
  [*] --> Published: Publish
  Draft --> Draft: Edit and Save draft
  Draft --> Published: Publish
  Draft --> [*]: Delete
  Published --> Published: Edit and Update (some details locked)
  Published --> Ongoing: Departure date arrives
  Ongoing --> Completed: Return date passes
```

| Status        | What it means                        | What you can do                                                            |
| ------------- | ------------------------------------ | -------------------------------------------------------------------------- |
| **Draft**     | Being prepared. Guests can't see it. | **Edit**, **Publish**, **Duplicate**, delete                               |
| **Published** | Live: guests can find and book it    | **View**, **Edit** (some details are locked), **Duplicate**, view bookings |
| **Ongoing**   | The trip is under way                | **View**, **Duplicate**, view bookings                                     |
| **Completed** | The trip has ended                   | **View**, **Duplicate**, view bookings                                     |

Travel Ninja moves a published tour to **Ongoing** on its departure date and to **Completed** after its return date. Ongoing and completed tours can't be changed.

## The tour cards

Each card shows the cover photo with the place name on it, the tour's title and status, and its destination, plus:

| On the card   | What it means                                                                                      |
| ------------- | -------------------------------------------------------------------------------------------------- |
| **Departure** | The date the tour leaves                                                                           |
| **Price**     | Price per person, in rupees                                                                        |
| **Capacity**  | Seats booked out of the seats available, for example **12/16**                                     |
| **Occupancy** | The share of seats sold, for example **75%**. Shows **—** when there's no booking information yet. |

Along the bottom of each card:

- The **⋮** button opens a short menu: **Duplicate** on every tour, and **Delete** on drafts.
- On the right: **Edit** and **Publish** on a draft; **View** and **Edit** on a published tour; **View** on an ongoing or completed tour.
- Clicking the tour's title opens its details.

The footer shows **Showing _x_ of _y_** tours, with page buttons when there's more than one page.

## How to find a tour

1. Type part of a tour's name or destination into **Search tours or destinations...**. The list updates once you stop typing.
2. Narrow it down with the **All statuses** and **All categories** drop-downs.
3. Clear the search box, or choose **All statuses** / **All categories**, to see everything again.

Search and the filters work together. Changing either takes you back to the first page. The page address keeps your search, filters and page, so you can bookmark or share a filtered list, and the browser's **Back** button returns to your previous filters.

![No tours match your filters, after searching for antarctica](/img/screens/tours/no-matches.png)

## A tour's details

Click a tour's title, or **View** on its card, to open its details: the cover photo across the top, then **About this tour**, the day-by-day **Itinerary**, **Inclusions & policy** (**Included**, **Not included** and the **Cancellation policy**) and the **Gallery**. A **Schedule & pricing** panel lists the departure and return dates, duration, **Price per guest**, seats and how many are booked, the guide and the category. Click a gallery photo to open it full size in a new tab.

![A published tour's details: cover photo, About this tour, the itinerary timeline, and the Schedule & pricing panel](/img/screens/tours/details.png)

The buttons at the top depend on the tour's status:

| Status                  | Buttons                                               |
| ----------------------- | ----------------------------------------------------- |
| **Draft**               | **Delete** (when allowed), **Edit tour**, **Publish** |
| **Published**           | **Edit tour**, **View bookings**                      |
| **Ongoing / Completed** | **View bookings**                                     |

**View bookings** opens the tour's bookings. See [Bookings](./bookings.md).

## How to create a tour

1. Click **New tour**. The **Create tour** screen opens.
2. Fill in its sections (on a computer, **Schedule & pricing** sits in a column on the right; on a phone it comes first):

   **Basics**
   - **Tour title** (required) and **Destination** (required)
   - **Category** (required): pick from the list
   - **Description**: what the trip is about

   **Cover & gallery**
   - **Cover image** (required): drag a photo onto the box, or click to browse. Wide photos with the subject in the centre work best, as tour cards crop to a wide banner. Use **Replace** or **Remove** to change it.
   - **Gallery** (at least one photo): click **Add photo** to add photos of the stays, food and highlights. You can pick several at once.

   **Itinerary**
   - One block per day, each with a **Title**, **Location** and **Description**. All three are required.
   - **Add day** adds the next day, and **Remove** deletes a day.

   **Inclusions & policy**
   - **Inclusions**, **Exclusions** and **Cancellation policy**, written for guests. Put one item per line.

   **Schedule & pricing**
   - **Duration (days)**, **Departure date** and **Return date**
   - **Price per person (INR)** and **Capacity** (the number of seats)
   - **Guide name**: the name of the guide leading the tour

3. Choose how to save:
   - **Save draft** keeps the tour hidden from guests so you can finish it later. The message **Draft saved** appears.
   - **Publish** puts the tour live for guests straight away. The message **Tour published** appears.

Either way you're returned to the Tours list. If a field is missing or wrong, a red message appears under it and nothing is saved. If the tour is saved but a photo doesn't upload, the message **Tour saved, but some photos weren't** appears: open the tour and add the photo again.

## How to publish a draft

1. Click **Publish** on the draft's card, or on its details screen.
2. Read the confirmation (**Publish this tour?**) and click **Publish tour**, or **Cancel** to keep it as a draft.

The message **Tour published** appears and the card shows **Published**. You can also publish while editing a draft: click **Publish** instead of **Save draft**.

![Publish this tour? The tour will go live, and guests will be able to find and book it.](/img/screens/tours/publish-confirm.png)

## How to edit a draft

1. Click **Edit** on the draft's card, or **Edit tour** on its details screen. The **Edit tour** screen opens, showing the tour's title and **Draft**.
2. Change what you need.
3. Click **Save draft** to keep it as a draft (the message **Tour updated** appears), or **Publish** to put it live (**Tour published**).

Saving without changing anything shows **No changes to save**.

## How to update a live tour

Guests may already have booked a published tour, so some changes would break their booking. Travel Ninja allows only the changes that are safe.

1. Click **Edit** on the tour's card, or **Edit tour** on its details screen. A note at the top says **This tour is live**.
2. Change what you need. Locked details are read-only and show **Locked while the tour is live**.
3. Click **Update**. The tour stays published and the message **Tour updated** appears.

What can change on a live tour:

| Detail                          | On a live tour                                                                                |
| ------------------------------- | --------------------------------------------------------------------------------------------- |
| Dates and price                 | Locked, along with any other detail Travel Ninja locks for that tour                          |
| **Capacity**                    | Can change, but not below the seats already booked                                            |
| **Inclusions**                  | Items can be added, not removed                                                               |
| **Exclusions**                  | Items can be removed, not added                                                               |
| **Itinerary**                   | Days can be reworded, but not added or removed                                                |
| **Cover & gallery**             | Can change, unless Travel Ninja has locked the photos for that tour (they're then greyed out) |
| Title, description, guide, etc. | Can change                                                                                    |

## How to duplicate a tour

Duplicating saves you re-entering a tour you run again, for example the same trip on a new date.

1. Click **⋮** on the tour's card and choose **Duplicate**. Any tour can be duplicated, whatever its status.
2. The **Duplicate tour** screen opens with everything copied: the title (with **(Copy)** added), details, itinerary, inclusions, price, seats, guide and photos. While it loads you see grey placeholders.
3. Pick the new **Departure date** and **Return date**. They start empty, because a new departure needs new dates.
4. Change anything else you need, for example the title.
5. Click **Save draft** or **Publish**.

The copy is saved as a new tour and you're returned to the Tours list. The original tour isn't changed. Nothing is saved until you click **Save draft** or **Publish**: leaving the screen creates no tour.

![The Duplicate tour screen: the form filled in from the original tour, with empty departure and return dates](/img/screens/tours/duplicate.png)

## How to delete a draft

1. Click **⋮** on the draft's card and choose **Delete**, or click **Delete** on its details screen.
2. Read the confirmation and click **Delete tour**, or **Cancel** to keep it.

![Delete this tour? The tour will be removed with its itinerary and photos. This can't be undone.](/img/screens/tours/delete-confirm.png)

The message **Tour deleted** appears and the tour disappears from the list. If it was the only tour on a later page, you're moved back a page. Only drafts can be deleted: once a tour is published, guests may have booked it.

## Business rules

- **Tour title** and **Destination** are required, up to 120 characters each. **Category** is required.
- **Description**, **Inclusions**, **Exclusions** and **Cancellation policy** are optional, up to 2,000 characters each.
- Every tour needs a **cover image** and at least **one gallery photo**, whether it's saved as a draft, published or edited.
- Photos must be JPG, PNG or WebP, and 5 MB or smaller. The gallery holds up to 10 photos.
- A tour needs at least one itinerary day. Each day needs a title and location (up to 100 characters) and a description (up to 2,000).
- **Duration (days)** is a whole number, at least 1.
- **Departure date** and **Return date** are required, and the return can't be before the departure.
- **Price per person (INR)** can't be negative. **Capacity** is a whole number, at least 1.
- **Guide name** is required, up to 100 characters.
- **Save draft** and **Publish** both check every rule above. A draft can't be saved half-finished.
- Drafts can be edited freely. Published tours can be updated within the live-tour limits above. Ongoing and completed tours can't be changed.
- Only drafts can be deleted.
- A duplicate is a new tour: it starts without dates, and saving it never changes the original.

## Messages you might see

| Message                                                                                                 | What it means                                       | What to do                                    |
| ------------------------------------------------------------------------------------------------------- | --------------------------------------------------- | --------------------------------------------- |
| **No tours yet**                                                                                        | The agency hasn't created any tours                 | Click **New tour**                            |
| **No tours match your filters**                                                                         | Nothing matches the search, status or category      | Try different terms or clear the filters      |
| **No tours on this page**                                                                               | The page number is past the last page               | Go back a page                                |
| **We couldn't load your tours**                                                                         | The list couldn't be loaded                         | Check your connection and click **Try again** |
| **Enter a tour title**, **Pick a category**, **Pick a departure date** and similar                      | A required field is empty                           | Fill it in                                    |
| **Enter the guide's name**                                                                              | **Guide name** is empty                             | Type the guide's name                         |
| **Add a cover image** / **Add at least one gallery photo**                                              | A required photo is missing                         | Add it                                        |
| **Return date can't be before departure**                                                               | The dates are the wrong way round                   | Fix the dates                                 |
| **Use a JPG, PNG or WebP image** / **Images must be 5 MB or smaller**                                   | The photo can't be used                             | Pick another photo                            |
| **The gallery holds up to 10 photos**                                                                   | The gallery is full                                 | Remove a photo first                          |
| **Add at least one day**                                                                                | The itinerary is empty                              | Click **Add day**                             |
| **_N_ seats are booked, so capacity can't go lower**                                                    | A live tour's capacity is below the seats booked    | Raise the capacity                            |
| **Inclusions can't be removed while the tour is live. Put back:** _items_                               | An inclusion was removed from a live tour           | Put the listed items back                     |
| **Exclusions can't be added while the tour is live. Take out:** _items_                                 | An exclusion was added to a live tour               | Remove the listed items                       |
| **Keep the same number of days while the tour is live**                                                 | Itinerary days were added or removed on a live tour | Restore the original number of days           |
| **Draft saved** / **Tour published** / **Tour updated** / **Tour deleted**                              | The change was saved                                | Nothing to do                                 |
| **Tour saved, but some photos weren't**                                                                 | The tour was saved, but a photo didn't upload       | Open the tour and add the photo again         |
| **No changes to save**                                                                                  | Saving was clicked with nothing changed             | Nothing to do                                 |
| **We couldn't publish this tour** / **We couldn't update this tour** / **We couldn't delete this tour** | The change didn't go through                        | Try again. If it keeps happening, report it.  |
| **Error!** with a reason                                                                                | Travel Ninja didn't accept the change               | Follow the reason given                       |

## Known limitations

- Tours can't be archived or taken offline from these screens.
- The description under the **Tours** heading always names **Wanderly Travels**.

## Related modules

- [Bookings](./bookings.md): guests book seats on published tours; **View bookings** on a tour's details opens them.
- [Customers](./customers.md): each guest's last trip links back to a tour.

## Things to check when testing

- [ ] Cards show the right status badge and buttons: **Edit** and **Publish** on drafts; **View** and **Edit** on published tours; **View** only on ongoing and completed tours.
- [ ] **⋮** shows **Duplicate** on every card, and **Delete** on drafts only.
- [ ] **Capacity** shows booked/total and **Occupancy** the matching percentage, or **—** with no booking data.
- [ ] Search matches by title and destination; status and category filters combine with it.
- [ ] Changing the search or a filter returns to page 1; the page address keeps the filters, and **Back** restores the previous ones.
- [ ] An empty agency shows **No tours yet**; a search with no results shows **No tours match your filters**.
- [ ] The tour's title and **View** open its details, with the buttons matching its status.
- [ ] **New tour**, then **Save draft** with an empty form, shows a message on every required field, including the cover and gallery.
- [ ] Return date before departure date shows **Return date can't be before departure**.
- [ ] Photos over 5 MB, or in another format, are refused with a message; an 11th gallery photo is refused.
- [ ] **Save draft** creates a **Draft** and **Publish** creates a **Published** tour, each with its message.
- [ ] **Publish** on a draft asks for confirmation; **Cancel** keeps it a draft, **Publish tour** makes it **Published**.
- [ ] Editing a draft and clicking **Save draft** shows **Tour updated**; with no change, **No changes to save**.
- [ ] Editing a published tour shows **This tour is live**; the dates and price are read-only, and **Update** keeps it published.
- [ ] On a live tour: capacity below the booked seats, removing an inclusion, adding an exclusion and adding or removing a day are each refused with their message.
- [ ] Opening the edit address of an ongoing or completed tour shows its details instead.
- [ ] **Duplicate** opens **Duplicate tour** filled from the original, with **(Copy)** in the title, the photos copied and empty dates; saving without dates asks for them.
- [ ] Saving a duplicate creates a new tour with the copied photos; the original is unchanged. Leaving the screen without saving creates nothing.
- [ ] Deleting asks for confirmation; **Cancel** keeps the tour, **Delete tour** removes it and shows **Tour deleted**.
- [ ] Deleting the only tour on the last page moves back one page.
