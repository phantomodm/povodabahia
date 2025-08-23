
# Todo List

This file tracks the remaining work and potential improvements for the Povo da Bahia super-app.

## High Priority
- [ ] **Test Async Article Generation**: Verify that articles generated from the admin panel appear immediately on the journalism page with a placeholder, and that the AI-generated image replaces it shortly after.

## Medium Priority
- [ ] **Improve Dating Matchmaking Algorithm**: The `getPotentialMatches` server action uses a simple interest-based scoring system. This could be enhanced with more sophisticated logic, potentially using a Genkit flow to rank potential matches based on profile compatibility.
- [ ] **Add Video to Social Feed**: The "Create Post" component has UI buttons for adding videos, but the functionality is not implemented. This would require adding support for video uploads and display in the social feed.
- [ ] **Enable "Hire" Button**: The "Hire" button for individual workers on the `/services` page is not yet functional. This would involve creating a booking or contact flow.

## Low Priority / Future Enhancements
- [ ] **Dynamic Language for Dates**: Dates throughout the app (e.g., in the forum, social feed) are formatted using `toLocaleDateString('pt-BR')`. This should be updated to dynamically use the current `lang` parameter for proper internationalization.

## Completed
- [x] **Implement 'Caminhos Conectados'**: The premium dating plan mentions a "Connected Paths" feature to see users you've crossed paths with. This requires implementing location tracking and a system to compare user location histories.
- [x] **Implement Role-Based Auth**: The `withAuth` HOC currently only checks if a user is logged in. It needs to be enhanced to check for specific user roles (e.g., 'admin', 'vendor') from the user's Firestore profile to properly secure the `/admin` and `/seller` routes.
- [x] **Implement 'Rewind' Feature**: The `DatingCard` component has a disabled "Rewind" button. This requires implementing a server action to undo the last 'dislike' action.
- [x] **Fix Hardcoded User in Social Feed**: Creating new posts and comments on the `/social` page currently uses a hardcoded user avatar. This should be updated to use the currently authenticated user's details.
- [x] **Connect Dating Chat**: The chat page at `/dating/chat/[matchId]` currently uses hardcoded match details ("Ana"). This needs to be connected to Firestore to fetch the real match's name and avatar.
- [x] **Implement Services Database**: The Services Directory pages (`/services` and `/services/[providerId]`) currently use hardcoded data. This data should be moved to and fetched from a Firestore collection.
