// API Baucha - OpenAPI Documentation Platform
// Original Author: Surhid Amatya
// Source: https://github.com/surhidamatya/api-baucha
// License: MIT (see LICENSE file in repository root)
//
// Copyright (c) 2026 Surhid Amatya


package utils

import (
	"fmt"
	"io"
	"log"
	"os"
	"path/filepath"
	"time"
)

// Logger represents a simple logger
type Logger struct {
	infoLogger  *log.Logger
	warnLogger  *log.Logger
	errorLogger *log.Logger
	debugLogger *log.Logger
	level       string
}

// NewLogger creates a new logger instance
func NewLogger(level string, logDir string) (*Logger, error) {
	// Create logs directory if it doesn't exist
	if err := os.MkdirAll(logDir, 0755); err != nil {
		return nil, fmt.Errorf("failed to create log directory: %w", err)
	}

	// Create log files
	timestamp := time.Now().Format("2006-01-02")
	combinedLogFile, err := os.OpenFile(
		filepath.Join(logDir, fmt.Sprintf("combined-%s.log", timestamp)),
		os.O_CREATE|os.O_WRONLY|os.O_APPEND,
		0666,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to open combined log file: %w", err)
	}

	errorLogFile, err := os.OpenFile(
		filepath.Join(logDir, fmt.Sprintf("error-%s.log", timestamp)),
		os.O_CREATE|os.O_WRONLY|os.O_APPEND,
		0666,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to open error log file: %w", err)
	}

	// Multi-writer for console and file
	multiWriter := io.MultiWriter(os.Stdout, combinedLogFile)
	errorMultiWriter := io.MultiWriter(os.Stderr, errorLogFile, combinedLogFile)

	logger := &Logger{
		infoLogger:  log.New(multiWriter, "[INFO] ", log.Ldate|log.Ltime|log.Lshortfile),
		warnLogger:  log.New(multiWriter, "[WARN] ", log.Ldate|log.Ltime|log.Lshortfile),
		errorLogger: log.New(errorMultiWriter, "[ERROR] ", log.Ldate|log.Ltime|log.Lshortfile),
		debugLogger: log.New(multiWriter, "[DEBUG] ", log.Ldate|log.Ltime|log.Lshortfile),
		level:       level,
	}

	return logger, nil
}

// Info logs an info message
func (l *Logger) Info(format string, v ...interface{}) {
	l.infoLogger.Printf(format, v...)
}

// Warn logs a warning message
func (l *Logger) Warn(format string, v ...interface{}) {
	l.warnLogger.Printf(format, v...)
}

// Error logs an error message
func (l *Logger) Error(format string, v ...interface{}) {
	l.errorLogger.Printf(format, v...)
}

// Debug logs a debug message (only if level is debug)
func (l *Logger) Debug(format string, v ...interface{}) {
	if l.level == "debug" {
		l.debugLogger.Printf(format, v...)
	}
}

// Fatal logs a fatal message and exits
func (l *Logger) Fatal(format string, v ...interface{}) {
	l.errorLogger.Fatalf(format, v...)
}
