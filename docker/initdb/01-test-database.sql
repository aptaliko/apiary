-- Runs once, when the apiary_pgdata volume is first created.
-- The integration and concurrency suites use a separate database so that
-- truncating test tables never touches local development data.
CREATE DATABASE apiary_test OWNER apiary;
