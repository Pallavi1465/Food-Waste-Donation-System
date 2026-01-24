// // const express = require('express');
// // const router = express.Router();
// // const Request = require('../models/request');

// // router.post('/', async (req, res) => {
// //   try {
// //     const { name, phone, address, need } = req.body || {};
// //     if (!name || !phone || !address || !need) return res.status(400).json({ error: 'Missing fields' });

// //     const request = new Request({ ...req.body, status: req.body.status || 'open' });
// //     await request.save();
// //     res.status(201).json({ message: 'Request created', request });
// //   } catch (err) {
// //     console.error('Error creating request:', err);
// //     res.status(500).json({ error: 'Failed to create request' });
// //   }
// // });

// // router.get('/', async (req, res) => {
// //   try {
// //     const requests = await Request.find().sort({ createdAt: -1 }).exec();
// //     res.json(requests);
// //   } catch (err) {
// //     console.error('Error reading requests:', err);
// //     res.status(500).json({ error: 'Failed to read requests' });
// //   }
// // });
// // // fetch("/api/donations?status=Available")
// // //   .then(res => res.json())
// // //   .then(data => showDonations(data));


  


// // module.exports = router;


// // const express = require('express');
// // const router = express.Router();
// // const Request = require('../models/request');

// // router.post('/', async (req, res) => {
// //   try {
// //     const { name, phone, address, need } = req.body || {};
// //     if (!name || !phone || !address || !need) {
// //       return res.status(400).json({ error: 'Missing required fields' });
// //     }

// //     const request = new Request({
// //       ...req.body,
// //       status: req.body.status || 'open'
// //     });

// //     await request.save();
// //     res.status(201).json({ message: 'Request created', request });

// //   } catch (err) {
// //     console.error('Error creating request:', err);
// //     res.status(500).json({ error: 'Server error while saving request' });
// //   }
// // });

// // router.get('/', async (req, res) => {
// //   try {
// //     const requests = await Request.find().sort({ createdAt: -1 }).exec();
// //     res.json(requests);
// //   } catch (err) {
// //     console.error('Error reading requests:', err);
// //     res.status(500).json({ error: 'Failed to read requests' });
// //   }
// // });

// // module.exports = router;


// const express = require('express');
// const router = express.Router();
// const Request = require('../models/request');
// const Donation = require('../models/donation');

// // Create request and match donations
// router.post('/', async (req, res) => {
//   try {
//     const { name, phone, address, need, ngo } = req.body || {};
//     if (!name || !phone || !address || !need) {
//       return res.status(400).json({ error: 'Missing required fields' });
//     }

//     const request = new Request({
//       name,
//       phone,
//       address,
//       need,
//       ngo,
//       status: 'open'
//     });

//     // Save request first
//     await request.save();

//     // Find matching donations
//     const matches = await Donation.find({
//       foodName: need,
//       status: 'Available'
//     });

//     // Update request with matched donations
//     request.matchedDonationIds = matches.map(d => d._id);
//     if (matches.length > 0) request.status = 'matched';
//     await request.save();

//     res.status(201).json({ message: 'Request created', request, matches });

//   } catch (err) {
//     console.error('Error creating request:', err);
//     res.status(500).json({ error: 'Server error while saving request' });
//   }
// });

// // Get all requests
// router.get('/', async (req, res) => {
//   try {
//     const requests = await Request.find().sort({ createdAt: -1 }).exec();
//     res.json(requests);
//   } catch (err) {
//     console.error('Error reading requests:', err);
//     res.status(500).json({ error: 'Failed to read requests' });
//   }
// });

// // Accept a donation
// router.post('/accept/:donationId/:requestId', async (req, res) => {
//   try {
//     const { donationId, requestId } = req.params;

//     const donation = await Donation.findById(donationId);
//     const request = await Request.findById(requestId);

//     if (!donation || donation.status !== 'Available') {
//       return res.status(400).json({ error: 'Donation not available' });
//     }

//     // Update donation
//     donation.status = 'Accepted';
//     donation.receiverId = request._id;
//     await donation.save();

//     // Update request
//     request.status = 'accepted';
//     await request.save();

//     res.json({ success: true, donation, request });
//   } catch (err) {
//     console.error('Error accepting donation:', err);
//     res.status(500).json({ error: 'Failed to accept donation' });
//   }
// });

// module.exports = router;

const express = require("express");
const router = express.Router();
const Request = require("../models/request");

// ---- Get Requests with Filter ----
router.get("/", async (req, res) => {
  try {
    const { status } = req.query;

    let filter = {};
    if (status && status !== "all") {
      filter.status = status;
    }

    const requests = await Request.find(filter).sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ error: "Server Error" });
  }
});

// ---- Create Request ----
router.post("/", async (req, res) => {
  try {
    const { name, phone, address, need, ngo } = req.body;
    if (!name || !phone || !address || !need) {
      return res.status(400).json({ error: "Missing fields" });
    }

    const newRequest = new Request({
      name,
      phone,
      address,
      need,
      ngo: ngo || "",
      status: "open"
    });

    const savedRequest = await newRequest.save();
    res.status(201).json(savedRequest);

  } catch (error) {
    res.status(500).json({ error: "Server Error" });
  }
});

// ---- Update Status ----
router.put("/:id", async (req, res) => {
  try {
    const { status } = req.body;
    const updated = await Request.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: "Server Error" });
  }
});

module.exports = router;
