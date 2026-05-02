# Stage 1

## Notification System Design

### Objective
Design and implement a Priority Inbox that displays the top 'n' (specifically top 10) most important unread notifications efficiently. Priority is based on a weighted system (`Placement` > `Result` > `Event`) and recency.

### Weight Assignment
- **Placement**: Highest priority (Weight: 3)
- **Result**: Medium priority (Weight: 2)
- **Event**: Lowest priority (Weight: 1)

### Approach

To efficiently maintain the top 10 notifications as new ones arrive, we will use a **Priority Queue** (specifically, a Min-Heap of size `k`, where `k = 10`). 

However, since we are dealing with a relatively small `n` (10), a sorted array or straightforward comparison can also be highly efficient. Given the constraints and the goal of demonstrating best practices, we will implement an approach that scales. For a true continuous stream, maintaining a sorted array of size 10 (inserting elements using binary search and shifting) is very fast and has `O(k)` insertion time, which is `O(1)` since `k` is a constant 10.

#### Data Structures
We define a `Notification` object containing:
- `ID`: Unique identifier
- `Type`: Placement, Result, Event
- `Message`: Content
- `Timestamp`: The time it was received
- `Weight`: Derived from `Type`

#### Comparison Logic
When comparing two notifications `A` and `B`:
1. Compare `Weight`: If `A.Weight > B.Weight`, A has higher priority.
2. If `A.Weight == B.Weight`, compare `Timestamp`: If `A.Timestamp > B.Timestamp` (A is more recent), A has higher priority.

#### Algorithm for Streaming Data
1. Initialize an array `topN` of size at most `10`.
2. As a new notification `N` arrives:
   a. Calculate its priority.
   b. If `topN` has fewer than 10 elements, insert `N` into `topN` in its correct sorted position (descending order of priority).
   c. If `topN` has 10 elements:
      - Compare `N` with the 10th element (the lowest priority element in the list).
      - If `N` has a higher priority than the 10th element, remove the 10th element and insert `N` into its correct sorted position in `topN`.
      - Otherwise, ignore `N`.

This algorithm ensures that we only process incoming data and maintain a very small memory footprint, achieving an `O(k)` (effectively `O(1)`) insertion time per new notification. 

### Why this approach?
- **Efficiency**: It avoids sorting the entire list of notifications (`O(N log N)`), processing each new one in `O(1)` time.
- **Scalability**: Can handle millions of incoming notifications without running out of memory.
- **Maintainability**: Clear and easy to extend if more notification types or weights are added.
