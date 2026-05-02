const TYPE_WEIGHTS = {
  'Placement': 3,
  'Result': 2,
  'Event': 1
};

class PriorityInbox {
  constructor(maxSize = 10) {
    this.maxSize = maxSize;
    this.topNotifications = [];
  }

  // Returns > 0 if a > b, < 0 if a < b, 0 if equal
  compare(a, b) {
    const weightA = TYPE_WEIGHTS[a.Type] || 0;
    const weightB = TYPE_WEIGHTS[b.Type] || 0;

    if (weightA !== weightB) {
      return weightB - weightA; // Descending order of weight
    }

    // If weights are equal, newer timestamp wins (descending order of timestamp)
    const timeA = new Date(a.Timestamp).getTime();
    const timeB = new Date(b.Timestamp).getTime();
    return timeB - timeA;
  }

  processNotification(notification) {
    if (!TYPE_WEIGHTS[notification.Type]) {
      // Ignore unknown types if necessary, or assign default weight
      return;
    }

    // If queue is not full, just add and sort
    if (this.topNotifications.length < this.maxSize) {
      this.topNotifications.push(notification);
      this.topNotifications.sort((a, b) => this.compare(a, b));
      return;
    }

    // If queue is full, check against the lowest priority element
    const lowestPriority = this.topNotifications[this.topNotifications.length - 1];
    
    if (this.compare(notification, lowestPriority) < 0) {
      // New notification has higher priority than the lowest one in the array
      // Find the correct insertion index
      let insertIndex = this.topNotifications.length - 1;
      while (insertIndex >= 0 && this.compare(notification, this.topNotifications[insertIndex]) < 0) {
        insertIndex--;
      }
      
      // Insert after the found index
      this.topNotifications.splice(insertIndex + 1, 0, notification);
      
      // Remove the last element (which is now at index 10)
      this.topNotifications.pop();
    }
  }

  getTopNotifications() {
    return this.topNotifications;
  }
}

// Sample Data derived from the document
const sampleNotifications = [
  { "ID": "d146095a", "Type": "Result", "Message": "mid-sem", "Timestamp": "2026-04-22 17:51:30" },
  { "ID": "b283218f", "Type": "Placement", "Message": "CSX Corporation hiring", "Timestamp": "2026-04-22 17:51:18" },
  { "ID": "81589ada", "Type": "Event", "Message": "farewell", "Timestamp": "2026-04-22 17:51:06" },
  { "ID": "0005513a", "Type": "Result", "Message": "mid-sem", "Timestamp": "2026-04-22 17:50:54" },
  { "ID": "ea836726", "Type": "Result", "Message": "project-review", "Timestamp": "2026-04-22 17:50:42" },
  { "ID": "003cb427", "Type": "Result", "Message": "external", "Timestamp": "2026-04-22 17:50:30" },
  { "ID": "e5c4ff20", "Type": "Result", "Message": "project-review", "Timestamp": "2026-04-22 17:50:18" },
  { "ID": "1cfce5ee", "Type": "Event", "Message": "tech-fest", "Timestamp": "2026-04-22 17:50:06" },
  { "ID": "cf2885a6", "Type": "Result", "Message": "project-review", "Timestamp": "2026-04-22 17:49:54" },
  { "ID": "8a7412bd", "Type": "Placement", "Message": "Advanced Micro Devices Inc. hiring", "Timestamp": "2026-04-22 17:49:42" },
  { "ID": "9a7412xx", "Type": "Event", "Message": "seminar", "Timestamp": "2026-04-22 17:52:00" }, // Extra event
  { "ID": "1a7412yy", "Type": "Placement", "Message": "Google hiring", "Timestamp": "2026-04-22 17:53:00" } // Extra placement (should be #1)
];

// Demonstration
const inbox = new PriorityInbox(10);
console.log("Processing stream of notifications...");

sampleNotifications.forEach(n => {
  inbox.processNotification(n);
});

console.log("\n--- Top 10 Priority Inbox ---");
inbox.getTopNotifications().forEach((n, index) => {
  console.log(`${index + 1}. [${n.Type}] ${n.Message} (${n.Timestamp})`);
});
