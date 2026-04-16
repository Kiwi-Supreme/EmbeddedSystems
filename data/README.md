# Project Data Assets

This folder contains the sample databases prepared for the Smart Helmet project.

## Files

- `mpu6050_accident_database.xlsx`
  Contains MPU6050 event samples with accident-oriented threshold guidance.
- `driver_customer_database.xlsx`
  Contains two sheets:
  `Drivers` and `Customers`
- `mpu6050_accident_database.csv`
  CSV export of the MPU6050 event sheet.
- `driver_sheet.csv`
  CSV export of the `Drivers` sheet.
- `customer_sheet.csv`
  CSV export of the `Customers` sheet.

## MPU6050 Threshold Logic Used

These values are intended for project demonstration and dataset preparation.
They are not certified crash limits and should be calibrated with real helmet-mounted sensor data before deployment.

- `False Alarm`
  Resultant acceleration below `1.50 g` and gyro below `120 dps`
- `Mild Tremor`
  Resultant acceleration from `1.50 g` to `2.49 g` or gyro from `120 dps` to `249 dps`
- `Accident`
  Resultant acceleration `2.50 g` or above, or gyro `250 dps` or above

## Notes

- Each requested dataset contains at least `20` records.
- Driver and customer entries are sample records for academic or demo use.
- The accident dataset includes labels such as `Accident`, `Mild Tremor`, and `False Alarm`, along with a description of what happened during each event.
