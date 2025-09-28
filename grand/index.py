import tensorflow as tf
import numpy as np
import matplotlib.pyplot as plt

# Step 1: Generate Training Data (Dynamic input with a formula)
# Here we generate random data for x and calculate y using the formula y = 2x^2 + 3x + 5
np.random.seed(42)

# Generate 1000 random input values between -10 and 10
x_train = np.random.uniform(-10, 10, 1000)
y_train = x_train + 2  # Formula: y = 2x^2 + 3x + 5

# Step 2: Pre-process Data (Normalization)
# TensorFlow models often work better if we normalize data (scale it to a smaller range)
x_train_normalized = (x_train - np.mean(x_train)) / np.std(x_train)

# Step 3: Create the Model
# A simple neural network with one hidden layer and one output layer
model = tf.keras.Sequential([
    tf.keras.layers.Dense(64, activation='relu', input_shape=(1,)),  # Hidden layer with ReLU activation
    tf.keras.layers.Dense(1)  # Output layer (regression task)
])

# Compile the model with Adam optimizer and MSE loss
model.compile(optimizer='adam', loss='mean_squared_error')

# Step 4: Train the Model
# Train the model with 1000 epochs
history = model.fit(x_train_normalized, y_train, epochs=1000, verbose=0)

# Step 5: Evaluate the Model (plot training loss curve)
plt.plot(history.history['loss'])
plt.title('Model Loss over Epochs')
plt.xlabel('Epochs')
plt.ylabel('Loss')
plt.show()

# Step 6: Make Predictions on New Data
# We will test the model with unseen inputs and make predictions
x_test = np.array([5, -3, 0, 8])  # Example test inputs (new x values)
x_test_normalized = (x_test - np.mean(x_train)) / np.std(x_train)  # Normalize test inputs

# Make predictions using the trained model
y_pred = model.predict(x_test_normalized)
print(f"Predictions for {x_test}:", y_pred)

# Step 7: Visualize the Predictions (Optional)
# Plotting the original data and the predictions for better understanding
plt.scatter(x_train, y_train, label='Training Data', alpha=0.5)
plt.plot(x_test, y_pred, 'ro', label='Predictions', markersize=10)
plt.xlabel('x values')
plt.ylabel('y values')
plt.legend()
plt.show()
