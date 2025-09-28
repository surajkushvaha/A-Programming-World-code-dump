import tensorflow as tf
import keras
import numpy as np

# Learning tensorflow
# Creating a model that predicts the next number in the sequence
# Input sequence: 2, 4, 6, 8, 10, 12, 14, 16, 18
# We want the model to predict the next number: 4, 6, 8, 10, 12, 14, 16, 18, 20

# 1. Create a model
model = keras.models.Sequential([
    keras.layers.Dense(units=1, input_shape=[1])  # Simple dense layer
])

# 2. Compile the model with Adam optimizer
model.compile(optimizer='adam', loss='mean_squared_error')

# 3. Train the model
xs = np.array([2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30])  # Input sequence
ys = np.array([4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32])  # Output sequence (next number)

# Increase the epochs for better learning
model.fit(xs, ys, epochs=10000)

# 4. Make a prediction
input_value = 10
# Make a prediction and round it
predicted_next_value = model.predict(np.array([input_value]))
rounded_prediction = round(predicted_next_value[0][0])

print(f"Given input {input_value}, the model predicts the next value: {rounded_prediction}")


model.save("test.h5")
