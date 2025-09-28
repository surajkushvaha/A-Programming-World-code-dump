import tensorflow as tf
import keras

# Load the model
model = keras.models.load_model("test.h5")

# Make a prediction
input_value = 200
predicted_next_value = model.predict(tf.constant([input_value]))

# Print the prediction
print(predicted_next_value)