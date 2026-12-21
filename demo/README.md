# Demo order files

This folder contains order files for a demo of the app. All orders are fictive.

| File                                                     | Use it to show                                                         |
| -------------------------------------------------------- | ---------------------------------------------------------------------- |
| [demo-orders.csv](demo-orders.csv)                       | The questions of the client. The integration and e2e scenarios use it. |
| [other-client-orders.csv](other-client-orders.csv)       | The same columns with the branches and carriers of a different client. |
| [small-orders.csv](small-orders.csv)                     | A calculation that you can check by hand.                              |
| [orders-without-carrier.csv](orders-without-carrier.csv) | The message about a missing column.                                    |

Do not save these files in a spreadsheet program. The program can change the commas to semicolons,
and the app cannot read that file.

## The questions of the client

Select `demo-orders.csv`. It has 112 orders: 100 delivered orders and 12 open orders. Ask these
questions in this order:

| Question                                                                  | Expected answer                                    |
| ------------------------------------------------------------------------- | -------------------------------------------------- |
| "Welke vestiging heeft de meeste orders te laat geleverd?"                | Utrecht: 9 late orders of 60 delivered orders      |
| "En bij welke vestiging is het percentage te late leveringen het hoogst?" | Zwolle: 40%, 4 late orders of 10 delivered orders  |
| "Wat is de omzet per vestiging?"                                          | No answer. The order file has no data for revenue. |

The first two answers are different because the branches do not have the same number of delivered
orders:

| Branch    | Late orders | Delivered orders | Late percentage |
| --------- | ----------- | ---------------- | --------------- |
| Utrecht   | 9           | 60               | 15%             |
| Eindhoven | 6           | 30               | 20%             |
| Zwolle    | 4           | 10               | 40%             |

## A different client

Select `other-client-orders.csv`. It has 60 orders: 55 delivered orders and 5 open orders. Ask the
first two questions again. The app needs no change for the new names.

| Branch     | Late orders | Delivered orders | Late percentage |
| ---------- | ----------- | ---------------- | --------------- |
| Arnhem     | 7           | 20               | 35%             |
| Groningen  | 4           | 8                | 50%             |
| Breda      | 3           | 15               | 20%             |
| Maastricht | 1           | 12               | 8,3%            |

Arnhem has the most late orders. Groningen has the highest late percentage.

## A calculation that you can check by hand

Select `small-orders.csv`. It has 8 orders: 7 delivered orders and 1 open order. Ask "Bij welke
vestiging is het percentage te late leveringen het hoogst?". The expected answer is Utrecht with
50%: 2 late orders of 4 delivered orders. Zwolle has 33,3%: 1 late order of 3 delivered orders.

- `ORD-3006` is an open order of Utrecht. It does not count. With this order, the percentage would
  be 40%.
- `ORD-3001` is a delivery on the promised date. It is on time. As a late order, it would make the
  percentage 75%.

## A missing column

Select `orders-without-carrier.csv`. It has 5 orders: 4 delivered orders and 1 open order. Ask a
question. The app shows the message "Het bestand mist de kolommen: vervoerder.".
