const BACKGROUND_COLOUR = "#000000";
const LINE_COLOUR = "#FFFFFF";
const LINE_WIDTH = 12;

var currentX = 0;
var currentY = 0;
var previousX = 0;
var previousY = 0;

var canvas;
var context;

function prepareCanvas() {
  canvas = document.getElementById("my-canvas");
  context = canvas.getContext("2d");

  context.fillStyle = BACKGROUND_COLOUR;
  context.fillRect(0, 0, canvas.clientWidth, canvas.clientHeight); // to fill canvas with white

  context.strokeStyle = LINE_COLOUR; // Changing line color
  context.lineWidth = LINE_WIDTH;
  context.lineJoin = "round"; // isko uske karne se line perfect banti hai

  var isPainting = false;

  document.addEventListener("mousedown", function (event) {
    // console.log("Mouse Pressed");
    isPainting = true;
    currentX = event.clientX - canvas.offsetLeft;
    currentY = event.clientY - canvas.offsetTop;

  });
  document.addEventListener("mousemove", function (event) {
    if (isPainting) {
      previousX = currentX;
      currentX = event.clientX - canvas.offsetLeft;

      previousY = currentY;
      currentY = event.clientY - canvas.offsetTop;
      // Four important methods to draw line on canvas
      draw(); // To actually draw the line
    }
    
  });
  document.addEventListener("mouseup", function (event) {
    // console.log("Mouse Released");
    isPainting = false;
  });

  canvas.addEventListener('mouseleave',function (event) {
    isPainting = false;
  })
//  Below code is for phones and tablet to work
  canvas.addEventListener("touchstart", function (event) {
    // console.log("Touch down");
    isPainting = true;
    currentX = event.touches[0].clientX - canvas.offsetLeft;
    currentY = event.touches[0].clientY - canvas.offsetTop;
  });

  canvas.addEventListener("touchend", function (event) {
    isPainting = false;
  });

  canvas.addEventListener("touchcancel", function (event) {
    isPainting = false
  });
  canvas.addEventListener("touchmove", function (event) {

    if (isPainting) {
      previousX = currentX;
      currentX = event.touches[0].clientX - canvas.offsetLeft;

      previousY = currentY;
      currentY = event.touches[0].clientY - canvas.offsetTop;
      // Four important methods to draw line on canvas
      draw()
    }
  
});
  
}
function draw() {
  context.beginPath();
  context.moveTo(previousX, previousY); // Start Coordinates of mouse
  context.lineTo(currentX, currentY); // End coordinate of mouse
  context.closePath(); // Creates the path
  context.stroke();
}

function clearCanvas() {
    currentX = 0;
    currentY = 0;
    previousX = 0;
    previousY = 0;
    context.fillRect(0, 0, canvas.clientWidth, canvas.clientHeight);
}
