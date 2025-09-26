// Trash service for fetching deleted feeds, species, and ingredients (mocked for now)

const mockFeeds = [
  { id: 1, name: "Feed A", deletedBy: "admin@feed.com", deletedAt: "2024-06-01", reason: "Obsolete" },
  { id: 2, name: "Feed B", deletedBy: "user@feed.com", deletedAt: "2024-06-02", reason: "Duplicate" },
];
const mockSpecies = [
  { id: 1, name: "Species X", deletedBy: "admin@feed.com", deletedAt: "2024-06-03", reason: "Merged" },
];
const mockIngredients = [
  { id: 1, name: "Ingredient Y", deletedBy: "user@feed.com", deletedAt: "2024-06-04", reason: "Outdated" },
];

const trashService = {
  getDeletedFeeds: async (token) => {
    // Replace with real API call when backend is ready
    return Promise.resolve(mockFeeds);
  },
  getDeletedSpecies: async (token) => {
    // Replace with real API call when backend is ready
    return Promise.resolve(mockSpecies);
  },
  getDeletedIngredients: async (token) => {
    // Replace with real API call when backend is ready
    return Promise.resolve(mockIngredients);
  },
};

export default trashService;
