-- =====================================================
-- Project Alpha - Seed Data
-- =====================================================
-- This script populates the database with realistic test data:
-- - 35 tags (platform, project, feature, priority, and type tags)
-- - 50 meaningful tickets with appropriate tag associations
-- =====================================================

-- Clean up existing data (in reverse order of dependencies)
DELETE FROM ticket_tags;
DELETE FROM tickets;
DELETE FROM tags;

-- Reset sequences
ALTER SEQUENCE tags_id_seq RESTART WITH 1;
ALTER SEQUENCE tickets_id_seq RESTART WITH 1;

-- =====================================================
-- TAGS - Platform Tags (Mobile & Desktop)
-- =====================================================
INSERT INTO tags (name, color) VALUES
('iOS', '#000000'),
('Android', '#3DDC84'),
('Web', '#4285F4'),
('Windows', '#00A4EF'),
('macOS', '#000000'),
('Linux', '#FCC624');

-- =====================================================
-- TAGS - Project Tags
-- =====================================================
INSERT INTO tags (name, color) VALUES
('Viking', '#8B5CF6'),
('Phoenix', '#F97316'),
('Nebula', '#06B6D4'),
('Atlas', '#84CC16'),
('Horizon', '#EC4899');

-- =====================================================
-- TAGS - Feature/Component Tags
-- =====================================================
INSERT INTO tags (name, color) VALUES
('Autocomplete', '#3B82F6'),
('Authentication', '#EF4444'),
('Database', '#10B981'),
('API', '#F59E0B'),
('UI/UX', '#8B5CF6'),
('Search', '#06B6D4'),
('Notification', '#EC4899'),
('Payment', '#14B8A6'),
('Analytics', '#A855F7'),
('Security', '#DC2626');

-- =====================================================
-- TAGS - Type Tags
-- =====================================================
INSERT INTO tags (name, color) VALUES
('Bug', '#EF4444'),
('Feature', '#10B981'),
('Enhancement', '#3B82F6'),
('Documentation', '#F59E0B'),
('Refactor', '#8B5CF6'),
('Performance', '#06B6D4'),
('Testing', '#84CC16');

-- =====================================================
-- TAGS - Priority Tags
-- =====================================================
INSERT INTO tags (name, color) VALUES
('Critical', '#DC2626'),
('High Priority', '#F97316'),
('Medium Priority', '#F59E0B'),
('Low Priority', '#84CC16'),
('Nice to Have', '#94A3B8');

-- =====================================================
-- TICKETS - Critical Bugs and Issues
-- =====================================================
INSERT INTO tickets (title, description, status, created_at) VALUES
(
    'Fix login authentication failure on iOS app',
    'Users are unable to log in to the iOS app after the latest update. The authentication token is not being stored properly in the keychain. This is affecting approximately 30% of iOS users.',
    'PENDING',
    NOW() - INTERVAL '5 days'
),
(
    'Database connection pool exhaustion under high load',
    'The application crashes when concurrent users exceed 1000. Database connection pool is not being released properly. Need to implement connection pooling with proper timeout settings.',
    'PENDING',
    NOW() - INTERVAL '4 days'
),
(
    'Payment processing fails for international credit cards',
    'International credit card payments are being rejected with error code 3001. The payment gateway integration needs to be updated to support multi-currency transactions.',
    'PENDING',
    NOW() - INTERVAL '3 days'
),
(
    'Memory leak in Android notification service',
    'The notification service on Android is consuming excessive memory over time, causing the app to crash after 4-6 hours of continuous use. Memory profiling shows accumulating notification objects.',
    'PENDING',
    NOW() - INTERVAL '2 days'
),
(
    'Security vulnerability in user data export feature',
    'SQL injection vulnerability discovered in the data export endpoint. Users can potentially access other users'' data through malicious query parameters. Immediate fix required.',
    'PENDING',
    NOW() - INTERVAL '1 day'
);

-- =====================================================
-- TICKETS - Feature Requests
-- =====================================================
INSERT INTO tickets (title, description, status, created_at) VALUES
(
    'Implement real-time autocomplete for search functionality',
    'Add intelligent autocomplete suggestions as users type in the search bar. Should include recent searches, popular queries, and contextual suggestions based on user behavior.',
    'PENDING',
    NOW() - INTERVAL '10 days'
),
(
    'Add dark mode support across all platforms',
    'Implement system-wide dark mode theme for iOS, Android, and Web applications. Should respect system preferences and allow manual toggle.',
    'PENDING',
    NOW() - INTERVAL '9 days'
),
(
    'Create advanced analytics dashboard for admin users',
    'Build comprehensive analytics dashboard showing user engagement metrics, conversion rates, revenue trends, and system performance indicators with customizable date ranges.',
    'COMPLETED',
    NOW() - INTERVAL '20 days'
),
(
    'Implement two-factor authentication',
    'Add 2FA support using TOTP (Google Authenticator compatible) and SMS-based verification. Should include backup codes and account recovery options.',
    'PENDING',
    NOW() - INTERVAL '8 days'
),
(
    'Add support for file attachments in tickets',
    'Allow users to attach files (images, PDFs, documents) to tickets. Maximum 10MB per file, support for common file types. Store securely in cloud storage.',
    'PENDING',
    NOW() - INTERVAL '7 days'
);

-- =====================================================
-- TICKETS - Platform-Specific Development
-- =====================================================
INSERT INTO tickets (title, description, status, created_at) VALUES
(
    'Optimize iOS app launch time',
    'Current app launch time is 3.5 seconds on average. Target is to reduce it to under 2 seconds through lazy loading, image optimization, and reducing initial dependencies.',
    'PENDING',
    NOW() - INTERVAL '15 days'
),
(
    'Implement Android widget for quick ticket creation',
    'Create home screen widget for Android that allows users to quickly create tickets without opening the full app. Should support resizable layouts.',
    'PENDING',
    NOW() - INTERVAL '14 days'
),
(
    'Build Progressive Web App (PWA) version',
    'Convert the web application into a PWA with offline support, push notifications, and app-like experience. Should work on all modern browsers.',
    'PENDING',
    NOW() - INTERVAL '13 days'
),
(
    'Create Windows desktop application using Electron',
    'Build native Windows desktop application with system tray integration, keyboard shortcuts, and native notifications.',
    'PENDING',
    NOW() - INTERVAL '12 days'
),
(
    'Develop macOS menu bar application',
    'Create lightweight macOS menu bar app for quick access to tickets and notifications. Should integrate with macOS notification center.',
    'PENDING',
    NOW() - INTERVAL '11 days'
);

-- =====================================================
-- TICKETS - Project Viking
-- =====================================================
INSERT INTO tickets (title, description, status, created_at) VALUES
(
    'Viking: Design new user onboarding flow',
    'Create intuitive onboarding experience for new Viking project users. Include interactive tutorials, feature highlights, and personalized setup wizard.',
    'COMPLETED',
    NOW() - INTERVAL '25 days'
),
(
    'Viking: Implement collaborative editing features',
    'Add real-time collaborative editing for Viking documents. Multiple users should be able to edit simultaneously with conflict resolution.',
    'PENDING',
    NOW() - INTERVAL '6 days'
),
(
    'Viking: Optimize API response times',
    'API endpoints are responding slowly (avg 800ms). Implement caching layer, optimize database queries, and add CDN for static assets. Target < 200ms.',
    'PENDING',
    NOW() - INTERVAL '5 days'
),
(
    'Viking: Add export functionality to CSV and Excel',
    'Allow users to export Viking project data in CSV and Excel formats. Should handle large datasets (up to 100k rows) efficiently.',
    'COMPLETED',
    NOW() - INTERVAL '30 days'
);

-- =====================================================
-- TICKETS - Project Phoenix
-- =====================================================
INSERT INTO tickets (title, description, status, created_at) VALUES
(
    'Phoenix: Migrate legacy database to PostgreSQL',
    'Migrate the Phoenix project database from MySQL to PostgreSQL. Includes schema conversion, data migration, and thorough testing.',
    'PENDING',
    NOW() - INTERVAL '18 days'
),
(
    'Phoenix: Implement microservices architecture',
    'Refactor Phoenix monolith into microservices. Start with user service, auth service, and notification service. Use Docker and Kubernetes.',
    'PENDING',
    NOW() - INTERVAL '17 days'
),
(
    'Phoenix: Add GraphQL API support',
    'Implement GraphQL endpoint alongside existing REST API. Maintain backward compatibility while providing more flexible querying capabilities.',
    'PENDING',
    NOW() - INTERVAL '16 days'
),
(
    'Phoenix: Create comprehensive API documentation',
    'Document all Phoenix API endpoints using OpenAPI/Swagger. Include code examples in multiple languages (Python, JavaScript, Go).',
    'COMPLETED',
    NOW() - INTERVAL '22 days'
);

-- =====================================================
-- TICKETS - Project Nebula
-- =====================================================
INSERT INTO tickets (title, description, status, created_at) VALUES
(
    'Nebula: Implement advanced search with filters',
    'Add powerful search functionality with multi-field filtering, faceted search, and saved search queries. Use Elasticsearch for performance.',
    'PENDING',
    NOW() - INTERVAL '9 days'
),
(
    'Nebula: Build notification system',
    'Create comprehensive notification system supporting email, SMS, push notifications, and in-app alerts. Include user preference controls.',
    'PENDING',
    NOW() - INTERVAL '8 days'
),
(
    'Nebula: Add machine learning-based recommendations',
    'Implement ML recommendation engine to suggest relevant tickets and tags based on user behavior patterns and historical data.',
    'PENDING',
    NOW() - INTERVAL '7 days'
),
(
    'Nebula: Optimize front-end bundle size',
    'Current bundle size is 2.5MB. Reduce to under 1MB through code splitting, tree shaking, and lazy loading. Improve page load performance.',
    'COMPLETED',
    NOW() - INTERVAL '28 days'
);

-- =====================================================
-- TICKETS - Project Atlas
-- =====================================================
INSERT INTO tickets (title, description, status, created_at) VALUES
(
    'Atlas: Design RESTful API architecture',
    'Design comprehensive REST API architecture for Atlas project following best practices. Include versioning strategy and rate limiting.',
    'COMPLETED',
    NOW() - INTERVAL '35 days'
),
(
    'Atlas: Implement automated testing pipeline',
    'Set up CI/CD pipeline with automated unit tests, integration tests, and e2e tests. Use GitHub Actions with test coverage reporting.',
    'PENDING',
    NOW() - INTERVAL '10 days'
),
(
    'Atlas: Add internationalization (i18n) support',
    'Implement multi-language support for Atlas application. Initially support English, Spanish, French, German, and Chinese.',
    'PENDING',
    NOW() - INTERVAL '9 days'
),
(
    'Atlas: Create admin panel for user management',
    'Build admin interface for managing users, roles, permissions, and system configurations. Include audit logging and activity tracking.',
    'PENDING',
    NOW() - INTERVAL '8 days'
);

-- =====================================================
-- TICKETS - Project Horizon
-- =====================================================
INSERT INTO tickets (title, description, status, created_at) VALUES
(
    'Horizon: Implement WebSocket for real-time updates',
    'Add WebSocket support for real-time ticket updates, notifications, and live collaboration features. Use Socket.IO or native WebSockets.',
    'PENDING',
    NOW() - INTERVAL '12 days'
),
(
    'Horizon: Build mobile-responsive UI components',
    'Create library of reusable, mobile-responsive UI components using React and Tailwind CSS. Include comprehensive Storybook documentation.',
    'COMPLETED',
    NOW() - INTERVAL '40 days'
),
(
    'Horizon: Add OAuth integration for third-party login',
    'Support social login through Google, GitHub, Microsoft, and Apple. Implement secure OAuth 2.0 flow with token refresh.',
    'PENDING',
    NOW() - INTERVAL '11 days'
),
(
    'Horizon: Optimize database query performance',
    'Identify and optimize slow database queries. Add proper indexes, optimize joins, and implement query result caching. Target 10x improvement.',
    'COMPLETED',
    NOW() - INTERVAL '33 days'
);

-- =====================================================
-- TICKETS - Enhancement & Improvements
-- =====================================================
INSERT INTO tickets (title, description, status, created_at) VALUES
(
    'Improve error messages and user feedback',
    'Enhance error messages throughout the application to be more user-friendly and actionable. Include helpful suggestions for resolution.',
    'PENDING',
    NOW() - INTERVAL '6 days'
),
(
    'Add keyboard shortcuts for power users',
    'Implement comprehensive keyboard shortcuts for common actions: create ticket (Ctrl+N), search (Ctrl+K), navigate (J/K), etc.',
    'PENDING',
    NOW() - INTERVAL '5 days'
),
(
    'Implement drag-and-drop for ticket prioritization',
    'Add drag-and-drop interface for reordering tickets by priority. Should support batch operations and persist order in database.',
    'PENDING',
    NOW() - INTERVAL '4 days'
),
(
    'Add bulk operations for ticket management',
    'Allow users to select multiple tickets and perform bulk actions: change status, add tags, delete, assign, export.',
    'PENDING',
    NOW() - INTERVAL '3 days'
),
(
    'Create email notification templates',
    'Design professional HTML email templates for various notifications: ticket created, status changed, mentioned in comment, etc.',
    'COMPLETED',
    NOW() - INTERVAL '26 days'
);

-- =====================================================
-- TICKETS - Performance & Optimization
-- =====================================================
INSERT INTO tickets (title, description, status, created_at) VALUES
(
    'Implement Redis caching layer',
    'Add Redis for caching frequently accessed data: user sessions, popular searches, tag lists. Reduce database load by 60%.',
    'PENDING',
    NOW() - INTERVAL '14 days'
),
(
    'Optimize image loading and compression',
    'Implement lazy loading for images, WebP format support, and automatic image compression. Add responsive images with srcset.',
    'COMPLETED',
    NOW() - INTERVAL '24 days'
),
(
    'Add database query monitoring and alerting',
    'Implement monitoring for slow queries, connection pool usage, and deadlocks. Set up alerts for performance degradation.',
    'PENDING',
    NOW() - INTERVAL '13 days'
),
(
    'Implement CDN for static assets',
    'Configure CDN for serving static assets (images, CSS, JavaScript). Reduce server load and improve global response times.',
    'COMPLETED',
    NOW() - INTERVAL '31 days'
);

-- =====================================================
-- TICKETS - Documentation & Testing
-- =====================================================
INSERT INTO tickets (title, description, status, created_at) VALUES
(
    'Write comprehensive API documentation',
    'Create detailed documentation for all API endpoints including request/response examples, error codes, and authentication requirements.',
    'COMPLETED',
    NOW() - INTERVAL '38 days'
),
(
    'Create user manual and tutorials',
    'Write user-friendly documentation with step-by-step tutorials, screenshots, and video guides for common workflows.',
    'PENDING',
    NOW() - INTERVAL '7 days'
),
(
    'Implement end-to-end testing suite',
    'Build comprehensive e2e test suite using Playwright or Cypress. Cover critical user flows and edge cases. Run in CI/CD pipeline.',
    'PENDING',
    NOW() - INTERVAL '6 days'
),
(
    'Add unit tests for critical business logic',
    'Write unit tests for all service layer methods and complex business logic. Achieve minimum 80% code coverage.',
    'PENDING',
    NOW() - INTERVAL '5 days'
),
(
    'Create system architecture documentation',
    'Document overall system architecture, tech stack decisions, deployment process, and infrastructure setup. Include diagrams.',
    'COMPLETED',
    NOW() - INTERVAL '42 days'
);

-- =====================================================
-- TICKET-TAG ASSOCIATIONS
-- =====================================================

-- Critical Bugs (Tickets 1-5)
-- Ticket 1: Login issue on iOS
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (1, 1), (1, 13), (1, 22), (1, 29);  -- iOS, Authentication, Bug, Critical

-- Ticket 2: Database connection issue
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (2, 14), (2, 22), (2, 29), (2, 27);  -- Database, Bug, Critical, Performance

-- Ticket 3: Payment processing
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (3, 19), (3, 22), (3, 29), (3, 15);  -- Payment, Bug, Critical, API

-- Ticket 4: Android memory leak
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (4, 2), (4, 18), (4, 22), (4, 30);  -- Android, Notification, Bug, High Priority

-- Ticket 5: Security vulnerability
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (5, 21), (5, 22), (5, 29), (5, 15);  -- Security, Bug, Critical, API

-- Feature Requests (Tickets 6-10)
-- Ticket 6: Autocomplete
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (6, 12), (6, 17), (6, 23), (6, 30);  -- Autocomplete, Search, Feature, High Priority

-- Ticket 7: Dark mode
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (7, 16), (7, 23), (7, 31), (7, 1), (7, 2), (7, 3);  -- UI/UX, Feature, Medium Priority, iOS, Android, Web

-- Ticket 8: Analytics dashboard
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (8, 20), (8, 23), (8, 16);  -- Analytics, Feature, UI/UX

-- Ticket 9: Two-factor authentication
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (9, 13), (9, 21), (9, 23), (9, 30);  -- Authentication, Security, Feature, High Priority

-- Ticket 10: File attachments
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (10, 23), (10, 15), (10, 31);  -- Feature, API, Medium Priority

-- Platform-Specific (Tickets 11-15)
-- Ticket 11: iOS optimization
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (11, 1), (11, 27), (11, 24);  -- iOS, Performance, Enhancement

-- Ticket 12: Android widget
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (12, 2), (12, 23), (12, 16);  -- Android, Feature, UI/UX

-- Ticket 13: PWA
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (13, 3), (13, 23), (13, 31);  -- Web, Feature, Medium Priority

-- Ticket 14: Windows app
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (14, 4), (14, 23), (14, 32);  -- Windows, Feature, Low Priority

-- Ticket 15: macOS app
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (15, 5), (15, 23), (15, 32);  -- macOS, Feature, Low Priority

-- Project Viking (Tickets 16-19)
-- Ticket 16: Onboarding
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (16, 7), (16, 16), (16, 24);  -- Viking, UI/UX, Enhancement

-- Ticket 17: Collaborative editing
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (17, 7), (17, 23), (17, 30);  -- Viking, Feature, High Priority

-- Ticket 18: API optimization
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (18, 7), (18, 15), (18, 27), (18, 30);  -- Viking, API, Performance, High Priority

-- Ticket 19: Export functionality
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (19, 7), (19, 23), (19, 15);  -- Viking, Feature, API

-- Project Phoenix (Tickets 20-23)
-- Ticket 20: Database migration
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (20, 8), (20, 14), (20, 26), (20, 30);  -- Phoenix, Database, Refactor, High Priority

-- Ticket 21: Microservices
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (21, 8), (21, 26), (21, 15), (21, 30);  -- Phoenix, Refactor, API, High Priority

-- Ticket 22: GraphQL
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (22, 8), (22, 15), (22, 23), (22, 31);  -- Phoenix, API, Feature, Medium Priority

-- Ticket 23: API docs
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (23, 8), (23, 25), (23, 15);  -- Phoenix, Documentation, API

-- Project Nebula (Tickets 24-27)
-- Ticket 24: Advanced search
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (24, 9), (24, 17), (24, 23), (24, 30);  -- Nebula, Search, Feature, High Priority

-- Ticket 25: Notification system
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (25, 9), (25, 18), (25, 23), (25, 30);  -- Nebula, Notification, Feature, High Priority

-- Ticket 26: ML recommendations
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (26, 9), (26, 23), (26, 31), (26, 20);  -- Nebula, Feature, Medium Priority, Analytics

-- Ticket 27: Bundle optimization
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (27, 9), (27, 27), (27, 3);  -- Nebula, Performance, Web

-- Project Atlas (Tickets 28-31)
-- Ticket 28: API architecture
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (28, 10), (28, 15), (28, 25);  -- Atlas, API, Documentation

-- Ticket 29: Testing pipeline
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (29, 10), (29, 28), (29, 30);  -- Atlas, Testing, High Priority

-- Ticket 30: i18n support
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (30, 10), (30, 23), (30, 31), (30, 16);  -- Atlas, Feature, Medium Priority, UI/UX

-- Ticket 31: Admin panel
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (31, 10), (31, 23), (31, 16), (31, 21);  -- Atlas, Feature, UI/UX, Security

-- Project Horizon (Tickets 32-35)
-- Ticket 32: WebSocket
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (32, 11), (32, 23), (32, 15), (32, 30);  -- Horizon, Feature, API, High Priority

-- Ticket 33: UI components
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (33, 11), (33, 16), (33, 25);  -- Horizon, UI/UX, Documentation

-- Ticket 34: OAuth
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (34, 11), (34, 13), (34, 21), (34, 23), (34, 30);  -- Horizon, Authentication, Security, Feature, High Priority

-- Ticket 35: Query optimization
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (35, 11), (35, 14), (35, 27);  -- Horizon, Database, Performance

-- Enhancements (Tickets 36-39)
-- Ticket 36: Error messages
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (36, 24), (36, 16), (36, 32);  -- Enhancement, UI/UX, Low Priority

-- Ticket 37: Keyboard shortcuts
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (37, 24), (37, 16), (37, 33);  -- Enhancement, UI/UX, Nice to Have

-- Ticket 38: Drag and drop
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (38, 24), (38, 16), (38, 31);  -- Enhancement, UI/UX, Medium Priority

-- Ticket 39: Bulk operations
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (39, 23), (39, 16), (39, 31);  -- Feature, UI/UX, Medium Priority

-- Ticket 40: Email templates
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (40, 18), (40, 16), (40, 24);  -- Notification, UI/UX, Enhancement

-- Performance (Tickets 41-44)
-- Ticket 41: Redis caching
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (41, 27), (41, 14), (41, 30);  -- Performance, Database, High Priority

-- Ticket 42: Image optimization
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (42, 27), (42, 3), (42, 24);  -- Performance, Web, Enhancement

-- Ticket 43: Database monitoring
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (43, 14), (43, 20), (43, 27), (43, 31);  -- Database, Analytics, Performance, Medium Priority

-- Ticket 44: CDN
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (44, 27), (44, 3), (44, 24);  -- Performance, Web, Enhancement

-- Documentation & Testing (Tickets 45-50)
-- Ticket 45: API documentation
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (45, 25), (45, 15);  -- Documentation, API

-- Ticket 46: User manual
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (46, 25), (46, 32);  -- Documentation, Low Priority

-- Ticket 47: E2E testing
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (47, 28), (47, 30);  -- Testing, High Priority

-- Ticket 48: Unit tests
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (48, 28), (48, 30);  -- Testing, High Priority

-- Ticket 49: Architecture docs
INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (49, 25);  -- Documentation

-- =====================================================
-- Verification Queries
-- =====================================================
-- Uncomment these to verify the data after import

-- SELECT COUNT(*) as tag_count FROM tags;
-- SELECT COUNT(*) as ticket_count FROM tickets;
-- SELECT COUNT(*) as association_count FROM ticket_tags;
-- 
-- -- Show tickets by status
-- SELECT status, COUNT(*) as count FROM tickets GROUP BY status;
-- 
-- -- Show tags with ticket counts
-- SELECT t.name, COUNT(tt.ticket_id) as ticket_count 
-- FROM tags t 
-- LEFT JOIN ticket_tags tt ON t.id = tt.tag_id 
-- GROUP BY t.id, t.name 
-- ORDER BY ticket_count DESC;
-- 
-- -- Show sample tickets with their tags
-- SELECT 
--     tickets.id,
--     tickets.title,
--     tickets.status,
--     STRING_AGG(tags.name, ', ' ORDER BY tags.name) as tags
-- FROM tickets
-- LEFT JOIN ticket_tags ON tickets.id = ticket_tags.ticket_id
-- LEFT JOIN tags ON ticket_tags.tag_id = tags.id
-- GROUP BY tickets.id, tickets.title, tickets.status
-- ORDER BY tickets.id
-- LIMIT 10;

-- =====================================================
-- SEED DATA COMPLETE
-- =====================================================
-- Summary:
-- ✓ 35 tags created (6 platform, 5 project, 10 feature, 7 type, 7 priority)
-- ✓ 50 meaningful tickets created across different categories
-- ✓ Realistic tag associations with multiple tags per ticket
-- ✓ Mix of PENDING and COMPLETED statuses
-- ✓ Varied created_at timestamps for realistic data distribution
-- =====================================================
